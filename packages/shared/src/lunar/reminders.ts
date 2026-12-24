import { Lunar, LunarMonth, Solar } from 'lunar-javascript';
import { toTraditionalLunarMonth } from '../data/lunarMonthNames';

export interface LunarReminder {
  /** Solar date of the evening before, when the reminder is due. */
  eve: { year: number; month: number; day: number };
  /** Lunar Date being announced, e.g. 閏五月初一. */
  lunarDate: string;
}

/** The current lunar month plus 12 more: about a year of reminders. */
const MONTHS_AHEAD = 13;

/**
 * Every 初一 and 十五 whose eve is `today` or later, in date order.
 * Leap Months count as months of their own.
 */
export function getLunarReminders(today: { year: number; month: number; day: number }): LunarReminder[] {
  const now = Solar.fromYmd(today.year, today.month, today.day).getLunar();
  const reminders: LunarReminder[] = [];

  // LunarMonth.next() visits Leap Months, which lunar-javascript numbers negatively (閏五月 is -5).
  let month = LunarMonth.fromYm(now.getYear(), now.getMonth());
  for (let i = 0; i < MONTHS_AHEAD; i++) {
    for (const day of [1, 15]) {
      if (i === 0 && day <= now.getDay()) continue;
      const lunar = Lunar.fromYmd(month.getYear(), month.getMonth(), day);
      const eve = lunar.getSolar().next(-1);
      reminders.push({
        eve: { year: eve.getYear(), month: eve.getMonth(), day: eve.getDay() },
        lunarDate: `${toTraditionalLunarMonth(lunar.getMonthInChinese())}月${lunar.getDayInChinese()}`,
      });
    }
    month = month.next(1);
  }
  return reminders;
}
