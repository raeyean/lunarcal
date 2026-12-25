import { describe, expect, it } from 'vitest';
import {
  clampLunarDate,
  clampSolarDate,
  formatLunarDate,
  getDayData,
  getLunarMonths,
  toLunarDate,
  toSolarDate,
  type CalendarDate,
} from '../index';

const date = (year: number, month: number, day: number): CalendarDate => ({ year, month, day });

describe('solar and lunar dates (#65)', () => {
  it.each([
    ['春節', date(2027, 1, 1), date(2027, 2, 6)],
    ['中秋', date(2027, 8, 15), date(2027, 9, 15)],
    ['a Leap Month', date(2028, -5, 1), date(2028, 6, 23)],
    ['the month before it', date(2028, 5, 1), date(2028, 5, 24)],
    ['a lunar year that ends in the next solar year', date(2100, 12, 29), date(2101, 1, 28)],
  ])('converts %s both ways', (_, lunar, solar) => {
    expect(toSolarDate(lunar)).toEqual(solar);
    expect(toLunarDate(solar)).toEqual(lunar);
  });

  it('names dates the way the day page does', () => {
    // Every day of 2028 and 2033: both have a Leap Month.
    for (const year of [2028, 2033]) {
      for (let d = new Date(Date.UTC(year, 0, 1)); d.getUTCFullYear() === year; d.setUTCDate(d.getUTCDate() + 1)) {
        const solar = date(year, d.getUTCMonth() + 1, d.getUTCDate());
        const { lunar, ganzhi } = getDayData(solar.year, solar.month, solar.day);
        expect(formatLunarDate(toLunarDate(solar))).toBe(`${ganzhi.year}年 ${lunar.monthCn}月${lunar.dayCn}`);
      }
    }
  });

  it('puts a Leap Month after the month it repeats', () => {
    expect(getLunarMonths(2028).map((m) => m.label).slice(3, 7)).toEqual(['四月', '五月', '閏五月', '六月']);
    expect(getLunarMonths(2027)).toHaveLength(12);
  });
});

describe('dates that do not exist (#65)', () => {
  it('moves to the last day of a shorter month', () => {
    expect(clampLunarDate(date(2028, -5, 30))).toEqual(date(2028, -5, 29));
    expect(clampSolarDate(date(2027, 2, 31))).toEqual(date(2027, 2, 28));
    expect(clampSolarDate(date(2028, 2, 31))).toEqual(date(2028, 2, 29));
  });

  it('uses the ordinary month in a year without that Leap Month', () => {
    expect(clampLunarDate(date(2027, -5, 30))).toEqual(date(2027, 5, getLunarMonths(2027)[4].days));
  });

  it('keeps dates that exist', () => {
    expect(clampLunarDate(date(2028, -5, 29))).toEqual(date(2028, -5, 29));
    expect(clampSolarDate(date(2028, 2, 29))).toEqual(date(2028, 2, 29));
  });
});
