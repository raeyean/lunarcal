import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Solar, Lunar } from 'lunar-javascript';
import { getNotificationSettings } from './notificationSettings';

// Local notifications are native-only; skip handler setup on web.
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

const REMINDER_CHANNEL_ID = 'lunar-reminders';
// expo-notifications creates this one, named "Miscellaneous", for notifications without a channel.
const FALLBACK_CHANNEL_ID = 'expo_notifications_fallback_notification_channel';

const LUNAR_MONTH_NAMES = [
  '', '正', '二', '三', '四', '五', '六',
  '七', '八', '九', '十', '十一', '臘',
];

interface LunarDate {
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  solarDate: Date;
  label: string;
}

/**
 * Compute the solar dates for the next ~12 months of lunar 1st and 15th days.
 * Returns the day BEFORE each lunar date (the eve) for notification scheduling.
 * Note: Leap lunar months are not included.
 */
export function getUpcomingLunarDates(): LunarDate[] {
  const results: LunarDate[] = [];
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const currentSolar = Solar.fromYmd(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const currentLunar = currentSolar.getLunar();
  const startYear = currentLunar.getYear();
  const startMonth = currentLunar.getMonth();

  for (let i = 0; i < 13; i++) {
    let lunarMonth = startMonth + i;
    let lunarYear = startYear;
    while (lunarMonth > 12) {
      lunarMonth -= 12;
      lunarYear += 1;
    }

    for (const lunarDay of [1, 15]) {
      try {
        const lunar = Lunar.fromYmd(lunarYear, lunarMonth, lunarDay);
        const solar = lunar.getSolar();
        const solarDate = new Date(solar.getYear(), solar.getMonth() - 1, solar.getDay());

        const eveDate = new Date(solarDate);
        eveDate.setDate(eveDate.getDate() - 1);

        // Today counts: its reminder may still be ahead. The scheduler skips times already past.
        if (eveDate >= today) {
          const dayName = lunarDay === 1 ? '初一' : '十五';
          results.push({
            lunarYear,
            lunarMonth,
            lunarDay,
            solarDate: eveDate,
            label: `農曆${LUNAR_MONTH_NAMES[lunarMonth]}月${dayName}`,
          });
        }
      } catch (err) {
        // lunar-javascript throws for invalid lunar dates (e.g. leap-month edge cases)
        console.warn(`Skipping invalid lunar date ${lunarYear}/${lunarMonth}/${lunarDay}:`, err);
        continue;
      }
    }
  }

  results.sort((a, b) => a.solarDate.getTime() - b.solarDate.getTime());
  return results;
}

export type PermissionResult = 'granted' | 'denied' | 'blocked';

export async function requestNotificationPermissions(): Promise<PermissionResult> {
  if (Platform.OS === 'web') return 'denied';
  const { status: existing, canAskAgain } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return 'granted';
  // System has permanently blocked — must open Settings
  if (!canAskAgain) return 'blocked';

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted' ? 'granted' : 'denied';
}

async function setUpReminderChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
    name: '初一十五提醒',
    importance: AndroidImportance.HIGH,
  });
  await Notifications.deleteNotificationChannelAsync(FALLBACK_CHANNEL_ID);
}

export async function scheduleAllLunarNotifications(): Promise<void> {
  if (Platform.OS === 'web') return;
  const settings = await getNotificationSettings();

  await Notifications.cancelAllScheduledNotificationsAsync();

  if (!settings.enabled) return;

  const result = await requestNotificationPermissions();
  if (result !== 'granted') return;

  await setUpReminderChannel();

  const dates = getUpcomingLunarDates();

  for (const entry of dates) {
    const trigger = new Date(entry.solarDate);
    trigger.setHours(settings.hour, settings.minute, 0, 0);

    if (trigger <= new Date()) continue;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '農曆提醒',
        body: `明天是${entry.label}`,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: trigger,
        channelId: REMINDER_CHANNEL_ID,
      },
    });
  }
}
