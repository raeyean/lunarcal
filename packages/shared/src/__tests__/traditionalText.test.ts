import { describe, expect, it } from 'vitest';
import { TRADITIONAL_TEXT_CHARS, computeBazi, getDayData, toTraditionalText } from '../index';
// App code with no React Native imports; plain functions and data.
import { scanChunk } from '../../../../src/utils/auspiciousScan';
import { DIR_ANGLES } from '../../../../src/constants/compass';

/**
 * Every character lunar-javascript returns in these fields that is already
 * traditional, reviewed for #51 (2020–2060 days, Bazi for 1900–2100). If
 * lunar-javascript starts returning a character outside this list and outside
 * the map, the guard fails: add it to the map, or here if it needs no change.
 */
const UNCHANGED = [
  '〇一丁七三上下不丑世丙中主乃久之乙九乳了事二互五井亡亢交亥亦人他代令伏休伴伶似位',
  '何佛作使依侯保修俯俱候偏偷元兄先光克兔入全八公六其冠冬冰凶凸出刑初利到券剃前加助',
  '劫勾化北十千升午半卒南卜占卯印危厄又及友反取受口只可台司吃合吉吊名吏君吠周命和咬',
  '咸品哭喜囊囚四因土地坎坐坯埋城基堂塘塞墓增壁壬夏夕外多夜大天夫失奎女奴好如妻始姻',
  '娘娥娶婆婚婢媳嫁嫌嫦子孔孤孩宅宇守安官定宜客室害宵家宿寅富寒封小少尾居屋山巢工巫',
  '己巳帛帝幕平年床庚府度庭康建廿弓引弟弦弱彭往征待徒得德心必忌忤怪恩悲惟惶惹愁意慎',
  '戊戌成戴戾房手扶抱拂招拜振挺接推提播支收放教散敬文斗新旁既日早旺昌明星是昴晦普暑',
  '暴曲更月有服朔望朝期木未朱松林架柏柘柳株栽桃桐桑桓棒植榜榴次止正此武死殃殊殿母毒',
  '比氐民水永池汪沉沐沙河沾泉泣泱流浪浴海消涸添清溪溽滔火灶焦然煞照熟牛牢物犬狂狗狠',
  '狼猴玄玉王理瓜生用田由甲申男留疫疾病瘟癸登白百皆皇盈益相眉看眠瞎石破碓磨祀祖神祟',
  '祥祭福禾秀秋空穿立符第箔箕箱罡羊羞群羽翼耀而耗肩胃背胎胸能腐腰腹自至致舌舍般船花',
  '若苦苫英草荔莫菊菜萌萍落著葬薄藏虎虹蚓蚯蛇蛤蛾蜃蜩螂螳蟀蟋血行衰西要覆角觜解言豺',
  '赤赦走起路身辛辰近退逆逐造逢遁遇遍道遭邪郎酉醉重金防降陟除陶隆雀雁雉雊雨雷露霹青',
  '非靡鞭食香高鬼魁鴠鴽鵙鹿麋黑鼎鼠',
].join('');

const allowed = new Set([...UNCHANGED, ...Object.values(TRADITIONAL_TEXT_CHARS), '后' /* 天后 */]);
const unexpected = (texts: Iterable<string>) => {
  const bad = new Map<string, string>();
  for (const s of texts) {
    for (const c of s) if (/\p{Script=Han}/u.test(c) && !allowed.has(c) && !bad.has(c)) bad.set(c, s);
  }
  return Object.fromEntries(bad);
};

function* days(from: number, to: number) {
  for (const d = new Date(Date.UTC(from, 0, 1)); d.getUTCFullYear() <= to; d.setUTCDate(d.getUTCDate() + 1)) {
    yield getDayData(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
  }
}

describe('lunar-javascript text in traditional characters (#51)', () => {
  it('getDayData shows no unreviewed character, 2020–2060', () => {
    const texts: string[] = [];
    for (const day of days(2020, 2060)) {
      const { tongshu, clash } = day;
      // Only text from lunar-javascript; the app's own wording (屬…者今日不宜) is not in scope.
      texts.push(
        clash.description.split('，')[0], clash.sha, clash.element.replace('五行：', ''),
        day.xingxiu, ...Object.values(day.directions), ...Object.values(tongshu).flat(),
      );
    }
    expect(unexpected(texts)).toEqual({});
  }, 60_000);

  it('Bazi charts show no unreviewed character', () => {
    const texts: string[] = [];
    for (let y = 1900; y <= 2100; y += 3) {
      for (const [md, time] of [['01-15', '00:30'], ['04-03', '05:30'], ['07-21', '11:30'], ['10-09', '17:30'], ['12-28', '22:30']]) {
        const chart = computeBazi({
          version: 1,
          solarDate: `${y}-${md}`,
          solarTime: time,
          gender: 'male',
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        });
        for (const p of [chart.year, chart.month, chart.day, chart.time]) {
          if (p) texts.push(...p.hideGan, p.naYin, p.shiShenGan, ...p.shiShenZhi, p.diShi);
        }
        texts.push(chart.taiYuan ?? '', chart.mingGong ?? '');
      }
    }
    expect(unexpected(texts)).toEqual({});
  });

  it.each([
    ['征鸟厉疾', '征鳥厲疾'],
    ['斗', '斗'],
    ['占门栖 房内东', '占門棲 房內東'],
    ['凶', '凶'],
    ['阴阳击冲', '陰陽擊沖'],
    ['天后', '天后'],
    ['益后', '益後'],
    ['咸池', '咸池'],
    ['温风至', '溫風至'],
  ])('%s → %s', (from, to) => {
    expect(toTraditionalText(from)).toBe(to);
  });

  it('keeps 吉/凶 values comparable', () => {
    for (const day of days(2026, 2026)) {
      expect(['吉', '凶']).toContain(day.tongshu.tianShenLuck);
      expect(['吉', '凶']).toContain(day.tongshu.xiuLuck);
    }
    const results = scanChunk('祭祀', null, new Date(2026, 0, 1), 366, new Date(2026, 11, 31)).results;
    expect(new Set(results.map((r) => r.tianShenType))).toEqual(new Set(['黃道', '黑道']));
  });

  it('CompassRose places every direction', () => {
    const missing = new Set<string>();
    for (const day of days(2024, 2027)) {
      for (const dir of Object.values(day.directions)) if (!(dir in DIR_ANGLES)) missing.add(dir);
    }
    expect([...missing]).toEqual([]);
  });

  it('shows 沖 and 煞 in traditional characters', () => {
    const day = getDayData(2026, 11, 22);
    expect(day.clash.sha).toMatch(/^[東南西北]$/);
    expect(day.clash.description).toMatch(/^\(\S+\)馬，屬馬者/);
  });
});
