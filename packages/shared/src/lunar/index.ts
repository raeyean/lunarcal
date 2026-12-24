/// <reference path="../types/lunar-javascript.d.ts" />
import { LunarUtil, Solar } from 'lunar-javascript';
import { getSpecialEvents } from '../data/specialEvents';
import { getDeityDay, type DeityDay } from '../data/deityDays';
import { dayYi, dayJi } from '../data/activityNames';
import { toTraditionalLunarMonth } from '../data/lunarMonthNames';
import { toTraditionalZodiac, toTraditionalEventName } from '../data/traditionalNames';
import { toTraditionalText as t, toTraditionalTexts } from '../data/traditionalText';

export interface TongshuData {
  taishen: string;
  pengzuGan: string;
  pengzuZhi: string;
  jiShen: string[];
  xiongSha: string[];
  tianShen: string;
  tianShenType: string;
  tianShenLuck: string;
  zhiXing: string;
  xiu: string;
  xiuLuck: string;
  xiuSong: string;
  positionXi: string;
  positionCai: string;
  positionFu: string;
  dayLu: string;
  yueXiang: string;
  liuYao: string;
  wuHou: string;
}

export interface ShichenSlot {
  name: string;
  range: string;
  label: string;
  luck: '吉' | '凶';
  ganzhi: string;
}

export interface DayData {
  solar: { year: number; month: number; day: number; weekDay: number };
  lunar: {
    monthCn: string;
    dayCn: string;
    yearCn: string;
    monthNum: number;
    dayNum: number;
  };
  ganzhi: {
    year: string;
    month: string;
    day: string;
  };
  yi: string[];
  ji: string[];
  clash: {
    animal: string;
    emoji: string;
    description: string;
    direction: string;
    element: string;
    taishen: string;
    zodiac: string;
    sha: string;
  };
  tongshu: TongshuData;
  jieqi: string | null;
  nextJieqi: { name: string; date: string } | null;
  festivals: string[];
  festivalShort: string | null;
  isCurrentMonth: boolean;
  deity: DeityDay | null;
  /** Short names of the day's festival and 神誕, each event once. */
  events: string[];
  phase: number;
  score: number;
  wuxing: string;
  /** 納音 of the day's 干支, e.g. 路旁土. */
  nayin: string;
  xingxiu: string;
  directions: Record<string, string>;
  shichen: ShichenSlot[];
  luckyHours: ShichenSlot[];
  pengzu: string[];
}

const ANIMAL_EMOJI: Record<string, string> = {
  '鼠': '🐀', '牛': '🐂', '虎': '🐅', '兔': '🐇',
  '龍': '🐉', '龙': '🐉', '蛇': '🐍',
  '馬': '🐴', '马': '🐴', '羊': '🐏',
  '猴': '🐒', '雞': '🐓', '鸡': '🐓',
  '狗': '🐕', '豬': '🐖', '猪': '🐖',
};

function getAnimalEmoji(chong: string): string {
  for (const [animal, emoji] of Object.entries(ANIMAL_EMOJI)) {
    if (chong.includes(animal)) return emoji;
  }
  return '🔴';
}

const TIANGAN = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const DIZHI   = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const SHICHEN_NAMES = [
  { name: '子時', range: '23:00–01:00', label: '夜半' },
  { name: '丑時', range: '01:00–03:00', label: '雞鳴' },
  { name: '寅時', range: '03:00–05:00', label: '平旦' },
  { name: '卯時', range: '05:00–07:00', label: '日出' },
  { name: '辰時', range: '07:00–09:00', label: '食時' },
  { name: '巳時', range: '09:00–11:00', label: '隅中' },
  { name: '午時', range: '11:00–13:00', label: '日中' },
  { name: '未時', range: '13:00–15:00', label: '日昳' },
  { name: '申時', range: '15:00–17:00', label: '晡時' },
  { name: '酉時', range: '17:00–19:00', label: '日入' },
  { name: '戌時', range: '19:00–21:00', label: '黃昏' },
  { name: '亥時', range: '21:00–23:00', label: '人定' },
];
const STEM_ELEMENT = ['木','木','火','火','土','土','金','金','水','水'];
const SHICHEN_START_STEM = [0, 2, 4, 6, 8, 0, 2, 4, 6, 8];

function moonPhase(year: number, month: number, day: number): number {
  const synodic = 29.530588;
  const ref = Date.UTC(2000, 0, 6, 18, 14) / 86400000;
  const now = Date.UTC(year, month - 1, day) / 86400000;
  const phaseDays = ((now - ref) % synodic + synodic) % synodic;
  return phaseDays / synodic;
}

/**
 * The day's twelve 時辰, with luck from the 天神 on duty: 黃道 hours are 吉 and
 * 黑道 hours are 凶, six of each. Same result as `Lunar.getTimes()`, read from
 * the library's tables because `getTimes()` builds 13 Lunar objects per day.
 */
function buildShichen(dayGanzhi: string): ShichenSlot[] {
  const startStem = SHICHEN_START_STEM[TIANGAN.indexOf(dayGanzhi[0])];
  const offset = LunarUtil.ZHI_TIAN_SHEN_OFFSET[dayGanzhi[1]];
  return SHICHEN_NAMES.map((s, i) => {
    const tianShen = LunarUtil.TIAN_SHEN[(i + offset) % 12 + 1];
    return {
      ...s,
      luck: LunarUtil.TIAN_SHEN_TYPE_LUCK[LunarUtil.TIAN_SHEN_TYPE[tianShen]],
      ganzhi: TIANGAN[(startStem + i) % 10] + DIZHI[i],
    };
  });
}

/** lunar-javascript's name for 財神誕, which is already in SPECIAL_LUNAR_EVENTS (#75). */
const DUPLICATE_FESTIVAL = '財神節';

export function getDayData(year: number, month: number, day: number, currentMonth?: number): DayData {
  const solar = Solar.fromYmd(year, month, day);
  const lunar = solar.getLunar();

  const chong = lunar.getDayChong();
  // Traditional names (#52): the zodiac the user picks and the event
  // descriptions are keyed in traditional characters.
  const rawChongAnimal = lunar.getDayChongShengXiao();
  const chongAnimal = toTraditionalZodiac(rawChongAnimal);
  // Free text in traditional characters (#51).
  const sha = t(lunar.getDaySha());
  const wuxing = t(lunar.getDayNaYin());
  const jieqi = toTraditionalEventName(lunar.getJieQi());

  let nextJieqi: { name: string; date: string } | null = null;
  for (let i = 1; i <= 45; i++) {
    const future = solar.next(i);
    const futureLunar = future.getLunar();
    const futureJq = futureLunar.getJieQi();
    if (futureJq) {
      nextJieqi = {
        name: toTraditionalEventName(futureJq),
        date: `${future.getMonth()}月${future.getDay()}日`,
      };
      break;
    }
  }

  const festivals: string[] = [
    ...lunar.getFestivals(),
    ...lunar.getOtherFestivals(),
  ].map(toTraditionalEventName).filter(name => name !== DUPLICATE_FESTIVAL);
  const specialEvents = getSpecialEvents(lunar.getMonth(), lunar.getDay());
  for (const evt of specialEvents) {
    festivals.push(evt.name);
  }
  const festivalShort = specialEvents.length > 0
    ? specialEvents[0].shortName
    : festivals.length > 0
      ? festivals[0]
      : null;

  const chongDesc = `${t(lunar.getDayChongDesc().replace(rawChongAnimal, chongAnimal))}，屬${chongAnimal}者今日不宜動土、出行`;
  const taishen = t(lunar.getDayPositionTai());
  const pengzuGan = t(lunar.getPengZuGan());
  const pengzuZhi = t(lunar.getPengZuZhi());

  const tongshu: TongshuData = {
    taishen,
    pengzuGan,
    pengzuZhi,
    jiShen: toTraditionalTexts(lunar.getDayJiShen()),
    xiongSha: toTraditionalTexts(lunar.getDayXiongSha()),
    tianShen: t(lunar.getDayTianShen()),
    tianShenType: t(lunar.getDayTianShenType()),
    tianShenLuck: t(lunar.getDayTianShenLuck()),
    zhiXing: t(lunar.getZhiXing()),
    xiu: t(lunar.getXiu()),
    xiuLuck: t(lunar.getXiuLuck()),
    xiuSong: t(lunar.getXiuSong()),
    positionXi: t(lunar.getDayPositionXiDesc()),
    positionCai: t(lunar.getDayPositionCaiDesc()),
    positionFu: t(lunar.getDayPositionFuDesc()),
    dayLu: t(lunar.getDayLu()),
    yueXiang: t(lunar.getYueXiang()),
    liuYao: t(lunar.getLiuYao()),
    wuHou: t(lunar.getWuHou()),
  };

  const lunarMonth = lunar.getMonth();
  const lunarDay = lunar.getDay();
  const deity = lunarMonth > 0 ? getDeityDay(lunarMonth, lunarDay) : null;
  const events: string[] = [];
  if (festivalShort) events.push(festivalShort);
  if (deity && !specialEvents.some(evt => evt.isDeityDay)) events.push(deity.deity);
  const phase = moonPhase(year, month, day);
  const dayGanzhi = lunar.getDayInGanZhi();
  const stemIdx = TIANGAN.indexOf(dayGanzhi[0] ?? '');
  const wuxingChar = stemIdx >= 0 ? STEM_ELEMENT[stemIdx] : (wuxing[0] ?? '');
  const xingxiu = tongshu.xiu.slice(0, 1);
  const yi = dayYi(lunar);
  const ji = dayJi(lunar);
  const xiuLuck = tongshu.xiuLuck;
  const score = Math.max(
    20,
    Math.min(
      99,
      50 + Math.min(yi.length * 3, 30) - Math.min(ji.length * 2, 20)
        + (xiuLuck === '吉' ? 10 : xiuLuck === '凶' ? -10 : 0),
    ),
  );
  const directions: Record<string, string> = {
    財神: tongshu.positionCai,
    喜神: tongshu.positionXi,
    福神: tongshu.positionFu,
    陽貴: t(lunar.getDayPositionYangGuiDesc()),
    陰貴: t(lunar.getDayPositionYinGuiDesc()),
  };
  const shichen = buildShichen(dayGanzhi);
  const luckyHours = shichen.filter(s => s.luck === '吉');
  const pengzu = [pengzuGan, pengzuZhi].filter(Boolean) as string[];

  return {
    solar: {
      year: solar.getYear(),
      month: solar.getMonth(),
      day: solar.getDay(),
      weekDay: solar.getWeek(),
    },
    lunar: {
      monthCn: toTraditionalLunarMonth(lunar.getMonthInChinese()),
      dayCn: lunar.getDayInChinese(),
      yearCn: lunar.getYearInChinese(),
      monthNum: lunarMonth,
      dayNum: lunarDay,
    },
    ganzhi: {
      year: lunar.getYearInGanZhi(),
      month: lunar.getMonthInGanZhi(),
      day: dayGanzhi,
    },
    yi,
    ji,
    clash: {
      animal: `沖${chongAnimal} (${chong})`,
      emoji: getAnimalEmoji(chongAnimal),
      description: chongDesc,
      direction: `煞${sha}`,
      element: `五行：${wuxing}`,
      taishen,
      zodiac: chongAnimal,
      sha,
    },
    tongshu,
    jieqi: jieqi || null,
    nextJieqi,
    festivals,
    festivalShort,
    isCurrentMonth: currentMonth ? month === currentMonth : true,
    deity,
    events,
    phase,
    score,
    wuxing: wuxingChar,
    nayin: wuxing,
    xingxiu,
    directions,
    shichen,
    luckyHours,
    pengzu,
  };
}

export function findUpcomingDeity(
  from: Date,
  withinDays: number = 60,
): { day: DayData; daysAway: number } | null {
  for (let i = 1; i <= withinDays; i++) {
    const d = new Date(from);
    d.setDate(d.getDate() + i);
    const data = getDayData(d.getFullYear(), d.getMonth() + 1, d.getDate());
    if (data.deity) return { day: data, daysAway: i };
  }
  return null;
}

export function getMonthDays(year: number, month: number): DayData[][] {
  const weeks: DayData[][] = [];
  const firstDay = Solar.fromYmd(year, month, 1);
  const firstWeekDay = firstDay.getWeek(); // 0=Sun … 6=Sat
  const daysInMonth = new Date(year, month, 0).getDate();
  let currentWeek: DayData[] = [];

  // Leading cells: days from the previous month
  if (firstWeekDay > 0) {
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    const daysInPrevMonth = new Date(prevYear, prevMonth, 0).getDate();
    const startDay = daysInPrevMonth - firstWeekDay + 1;
    for (let d = startDay; d <= daysInPrevMonth; d++) {
      currentWeek.push(getDayData(prevYear, prevMonth, d, month));
    }
  }

  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    currentWeek.push(getDayData(year, month, day, month));
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  // Trailing cells: days from the next month
  if (currentWeek.length > 0) {
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;
    let nextDay = 1;
    while (currentWeek.length < 7) {
      currentWeek.push(getDayData(nextYear, nextMonth, nextDay, month));
      nextDay++;
    }
    weeks.push(currentWeek);
  }

  return weeks;
}

export function getChineseMonthName(year: number, month: number): string {
  const numCn = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const yearStr = year.toString().split('').map(d => numCn[parseInt(d)]).join('');
  const monthNames = ['', '一月', '二月', '三月', '四月', '五月', '六月',
    '七月', '八月', '九月', '十月', '十一月', '十二月'];
  return `${yearStr}年${monthNames[month]}`;
}
