import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { getLunarReminders } from '@lunarcal/shared';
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

  const now = new Date();
  const today = { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };

  for (const { eve, lunarDate } of getLunarReminders(today)) {
    const trigger = new Date(eve.year, eve.month - 1, eve.day, settings.hour, settings.minute);

    if (trigger <= new Date()) continue;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '農曆提醒',
        body: `明天是農曆${lunarDate}`,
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
