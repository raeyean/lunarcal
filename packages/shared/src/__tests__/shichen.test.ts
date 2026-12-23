import { describe, it, expect } from 'vitest';
import { Solar } from 'lunar-javascript';
import { getDayData } from '../lunar/index';

describe('Hour Luck from almanac data (#58)', () => {
  it('matches lunar-javascript for a full 干支 cycle, across a year end', () => {
    for (let i = 0; i < 60; i++) {
      const solar = Solar.fromYmd(2026, 12, 1).next(i);
      const { shichen } = getDayData(solar.getYear(), solar.getMonth(), solar.getDay());
      const expected = solar.getLunar().getTimes().slice(0, 12)
        .map(t => ({ ganzhi: t.getGanZhi(), luck: t.getTianShenLuck() }));
      expect(shichen.map(({ ganzhi, luck }) => ({ ganzhi, luck }))).toEqual(expected);
    }
  });

  it('lists all six 吉 hours of 辛未日', () => {
    const { luckyHours } = getDayData(2026, 12, 23);
    expect(luckyHours.map(s => s.name).join('')).toBe('寅時卯時巳時申時戌時亥時');
  });
});
