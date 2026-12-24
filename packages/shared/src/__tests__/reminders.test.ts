import { describe, expect, it } from 'vitest';
import { getDayData, getLunarReminders } from '../index';

const ymd = (d: { year: number; month: number; day: number }) =>
  [d.year, d.month, d.day].map((n) => String(n).padStart(2, '0')).join('-');
const list = (year: number, month: number, day: number) =>
  getLunarReminders({ year, month, day }).map((r) => `${ymd(r.eve)} ${r.lunarDate}`);

/** The same list, found by looking at every solar day instead of walking lunar months. */
function scan(year: number, month: number, day: number, count: number): string[] {
  const found: string[] = [];
  const eve = new Date(Date.UTC(year, month - 1, day));
  while (found.length < count) {
    const next = new Date(eve);
    next.setUTCDate(next.getUTCDate() + 1);
    const { monthCn, dayCn } = getDayData(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate()).lunar;
    if (dayCn === '初一' || dayCn === '十五') {
      found.push(`${ymd({ year: eve.getUTCFullYear(), month: eve.getUTCMonth() + 1, day: eve.getUTCDate() })} ${monthCn}月${dayCn}`);
    }
    eve.setUTCDate(eve.getUTCDate() + 1);
  }
  return found;
}

describe('初一 and 十五 reminders (#72)', () => {
  it('includes a coming Leap Month', () => {
    expect(list(2028, 6, 20).slice(0, 3)).toEqual([
      '2028-06-22 閏五月初一',
      '2028-07-06 閏五月十五',
      '2028-07-21 六月初一',
    ]);
  });

  it('starts from inside a Leap Month', () => {
    expect(list(2028, 6, 25).slice(0, 2)).toEqual(['2028-07-06 閏五月十五', '2028-07-21 六月初一']);
    expect(list(2028, 7, 15)[0]).toBe('2028-07-21 六月初一');
  });

  it("keeps today's reminder and drops it the day after", () => {
    expect(list(2028, 7, 6)[0]).toBe('2028-07-06 閏五月十五');
    expect(list(2028, 7, 7)[0]).toBe('2028-07-21 六月初一');
  });

  it.each([
    [2026, 12, 24],
    [2028, 6, 20],
    [2028, 6, 25],
    [2028, 7, 15],
    [2028, 7, 23],
    [2033, 12, 25], // inside 閏冬月, which runs into the next solar year
  ])('misses nothing for about a year from %i-%i-%i', (year, month, day) => {
    const reminders = list(year, month, day);
    expect(reminders.length).toBeGreaterThanOrEqual(24);
    expect(reminders).toEqual(scan(year, month, day, reminders.length));
  });
});
