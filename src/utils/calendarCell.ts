import type { DayData } from './lunar';

/** Half a day as a fraction of the lunar cycle, so each 朔 and 望 marks one day. */
const HALF_DAY = 0.5 / 29.530588;

export function isNewOrFullMoon(phase: number) {
  return Math.min(phase, 1 - phase) < HALF_DAY || Math.abs(phase - 0.5) < HALF_DAY;
}

/** What a screen reader says for a day in the month grid. */
export function dayCellLabel({ solar, lunar, jieqi, festivalShort }: DayData) {
  const events = [jieqi, festivalShort].filter(Boolean).map(name => ` ${name}`).join('');
  return `${solar.month}月${solar.day}日 農曆${lunar.monthCn}月${lunar.dayCn}${events}`;
}
