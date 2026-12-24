import { describe, expect, it } from 'vitest';
import { Lunar } from 'lunar-javascript';
import { getDayData } from '../index';

function onLunarDay(month: number, day: number) {
  const solar = Lunar.fromYmd(2027, month, day).getSolar();
  return getDayData(solar.getYear(), solar.getMonth(), solar.getDay());
}

describe('Festivals and 神誕 of a day (#67)', () => {
  it.each([
    [2, 2, '土地誕'],
    [2, 19, '觀音誕'],
    [3, 23, '天后誕'],
    [4, 14, '呂祖誕'],
    [6, 19, '觀音誕'],
    [9, 19, '觀音誕'],
  ])('lists the same event once on %i-%i', (month, day, name) => {
    const data = onLunarDay(month, day);
    expect(data.events).toEqual([name]);
    expect(data.deity).not.toBeNull(); // its details card still shows
  });

  it.each([
    [11, 19, ['觀音誕', '日神']],
    [6, 24, ['關帝誕', '雷祖']],
    [3, 3, ['北帝誕', '王母娘娘']],
    [4, 8, ['譚公誕', '釋迦牟尼佛']],
  ])('keeps separate events on %i-%i', (month, day, names) => {
    expect(onLunarDay(month, day).events).toEqual(names);
  });

  it('lists a day with only a 神誕, only a festival, or neither', () => {
    expect(onLunarDay(2, 3).events).toEqual(['文昌帝君']);
    expect(onLunarDay(8, 23).events).toEqual(['黃大仙誕']);
    expect(onLunarDay(2, 5).events).toEqual([]);
  });
});
