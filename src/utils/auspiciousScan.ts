import { Solar } from 'lunar-javascript';
import { dayYi, dayJi, toTraditionalLunarMonth, toTraditionalText, toTraditionalZodiac } from '@lunarcal/shared';

export interface AuspiciousResult {
  date: { year: number; month: number; day: number };
  lunarDate: string;
  ganzhiDay: string;
  weekDay: number;
  yi: string[];
  ji: string[];
  tianShen: string;
  tianShenType: string;
  /** 吉 on 黃道 days, 凶 on 黑道 days. */
  tianShenLuck: string;
}

/**
 * Every day from `from` to `days` days later, both included, whose 宜 has
 * `activity`. Days that clash with `zodiac` are left out.
 */
export function findDays(activity: string, zodiac: string | null, from: Date, days: number): AuspiciousResult[] {
  const results: AuspiciousResult[] = [];

  for (let i = 0; i <= days; i++) {
    const current = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    const year = current.getFullYear();
    const month = current.getMonth() + 1;
    const day = current.getDate();

    const solar = Solar.fromYmd(year, month, day);
    const lunar = solar.getLunar();

    // Traditional names, the same as the activity list the user picks from (#42).
    const yi = dayYi(lunar);

    if (yi.includes(activity)) {
      // Traditional, like the stored zodiac (馬, not 马; #52).
      const clashAnimal = toTraditionalZodiac(lunar.getDayChongShengXiao());

      if (!zodiac || clashAnimal !== zodiac) {
        results.push({
          date: { year, month, day },
          lunarDate: `${toTraditionalLunarMonth(lunar.getMonthInChinese())}月${lunar.getDayInChinese()}`,
          ganzhiDay: lunar.getDayInGanZhi(),
          weekDay: solar.getWeek(),
          yi,
          ji: dayJi(lunar),
          tianShen: toTraditionalText(lunar.getDayTianShen()),
          tianShenType: toTraditionalText(lunar.getDayTianShenType()),
          tianShenLuck: lunar.getDayTianShenLuck(),
        });
      }
    }
  }

  return results;
}
