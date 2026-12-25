import { Lunar, LunarUtil, LunarYear, Solar } from 'lunar-javascript';
import { toTraditionalLunarMonth } from '../data/lunarMonthNames';

export interface CalendarDate {
  year: number;
  /** In the lunar calendar a Leap Month is negative: 閏五月 is -5. */
  month: number;
  day: number;
}

export interface LunarMonthInfo {
  /** Negative for a Leap Month. */
  month: number;
  /** 正月, 閏五月 … */
  label: string;
  days: number;
}

const GAN = '甲乙丙丁戊己庚辛壬癸';
const ZHI = '子丑寅卯辰巳午未申酉戌亥';

export function toLunarDate({ year, month, day }: CalendarDate): CalendarDate {
  const lunar = Solar.fromYmd(year, month, day).getLunar();
  return { year: lunar.getYear(), month: lunar.getMonth(), day: lunar.getDay() };
}

export function toSolarDate({ year, month, day }: CalendarDate): CalendarDate {
  const solar = Lunar.fromYmd(year, month, day).getSolar();
  return { year: solar.getYear(), month: solar.getMonth(), day: solar.getDay() };
}

/** 干支 of a lunar year, e.g. 丁未 for 2027. */
export function getLunarYearName(year: number): string {
  return GAN[(year - 4) % 10] + ZHI[(year - 4) % 12];
}

/** 初一 … 三十. */
export function getLunarDayName(day: number): string {
  return LunarUtil.DAY[day];
}

const monthsByYear = new Map<number, LunarMonthInfo[]>();

/** The months of a lunar year in order: 12, or 13 with a Leap Month. */
export function getLunarMonths(year: number): LunarMonthInfo[] {
  let months = monthsByYear.get(year);
  if (!months) {
    months = LunarYear.fromYear(year).getMonthsInYear().map((m) => ({
      month: m.getMonth(),
      label: `${toTraditionalLunarMonth(Lunar.fromYmd(year, m.getMonth(), 1).getMonthInChinese())}月`,
      days: m.getDayCount(),
    }));
    monthsByYear.set(year, months);
  }
  return months;
}

/**
 * The closest lunar date that exists. A Leap Month the year doesn't have becomes
 * the month it repeats, and 三十 in a 29-day month becomes 廿九.
 */
export function clampLunarDate({ year, month, day }: CalendarDate): CalendarDate {
  const months = getLunarMonths(year);
  const found = months.find((m) => m.month === month) ?? months.find((m) => m.month === Math.abs(month))!;
  return { year, month: found.month, day: Math.min(day, found.days) };
}

export function getSolarMonthDays(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** The closest solar date that exists: 31 April becomes 30 April. */
export function clampSolarDate({ year, month, day }: CalendarDate): CalendarDate {
  return { year, month, day: Math.min(day, getSolarMonthDays(year, month)) };
}

/** 丁未年 正月初一 */
export function formatLunarDate({ year, month, day }: CalendarDate): string {
  const { label } = getLunarMonths(year).find((m) => m.month === month)!;
  return `${getLunarYearName(year)}年 ${label}${getLunarDayName(day)}`;
}
