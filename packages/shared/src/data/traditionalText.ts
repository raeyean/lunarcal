/**
 * Free text from lunar-javascript in traditional characters (#51).
 *
 * lunar-javascript returns its 通書 and 八字 text in simplified characters
 * (煞东, 子不问卜自惹祸殃, 劫财). The Activity (#42), Lunar Month (#48) and
 * Clash Animal / solar-term / festival (#52) tables convert whole names; this
 * map covers everything else, one character at a time.
 *
 * Why a committed character map, and not something else:
 * - opencc-js would add about 1.1 MB at runtime, and picks the wrong form for
 *   this vocabulary (斗星 → 鬥星, 征鳥 → 徵鳥, 占門 → 佔門, 凶 → 兇).
 * - lunar-javascript's I18n only covers part of the text (not 彭祖, 物候, 凶煞,
 *   值神 or the 二十八宿 poems), and switching it would change the Activity
 *   names the #42 table is keyed on.
 * - Whole-string tables per field would need about 550 entries.
 *
 * The map holds only the simplified characters lunar-javascript actually
 * returns. Where Taiwan and Hong Kong forms differ, it uses the Taiwan form
 * (床, 群, 溫, 戶, 為), as the rest of the app does. Characters that are
 * already correct are left out: 丑 (地支), 占 (占門), 凶, 斗 (宿), 征 (征鳥厲疾),
 * 咸 (咸池), 台 (鼎台). Where the form depends on the word, PHRASES wins
 * (天后 is a deity; 益后, 之后 become 後). A test scans 2020–2060 so new
 * lunar-javascript text cannot slip through unreviewed.
 */
export const TRADITIONAL_TEXT_CHARS: Readonly<Record<string, string>> = {
  万: '萬', 专: '專', 东: '東', 丝: '絲', 两: '兩', 丧: '喪', 丰: '豐', 临: '臨', 为: '為', 乐: '樂',
  乡: '鄉', 买: '買', 乱: '亂', 于: '於', 亏: '虧', 产: '產', 亲: '親', 从: '從', 仓: '倉', 仪: '儀',
  会: '會', 伤: '傷', 余: '餘', 儿: '兒', 兴: '興', 养: '養', 兽: '獸', 内: '內', 军: '軍', 冲: '沖',
  冻: '凍', 凉: '涼', 击: '擊', 别: '別', 剑: '劍', 动: '動', 匮: '匱', 医: '醫', 华: '華', 单: '單',
  卖: '賣', 厉: '厲', 厌: '厭', 厕: '廁', 厨: '廚', 参: '參', 双: '雙', 发: '發', 后: '後', 员: '員',
  哑: '啞', 园: '園', 圣: '聖', 坚: '堅', 坟: '墳', 墙: '牆', 声: '聲', 处: '處', 复: '復', 头: '頭',
  妇: '婦', 娄: '婁', 孙: '孫', 宁: '寧', 宝: '寶', 宠: '寵', 宫: '宮', 宾: '賓', 寝: '寢', 对: '對',
  寿: '壽', 将: '將', 尘: '塵', 尝: '嘗', 尽: '盡', 岁: '歲', 岗: '崗', 带: '帶', 并: '並', 庄: '莊',
  庆: '慶', 库: '庫', 废: '廢', 开: '開', 张: '張', 弯: '彎', 强: '強', 归: '歸', 当: '當', 恋: '戀',
  悬: '懸', 惊: '驚', 愿: '願', 户: '戶', 执: '執', 护: '護', 挚: '摯', 损: '損', 摇: '搖', 敌: '敵',
  无: '無', 时: '時', 昼: '晝', 晓: '曉', 暂: '暫', 机: '機', 杀: '殺', 来: '來', 杨: '楊', 栖: '棲',
  楼: '樓', 横: '橫', 残: '殘', 毕: '畢', 气: '氣', 没: '沒', 泪: '淚', 泻: '瀉', 泽: '澤', 润: '潤',
  涧: '澗', 渐: '漸', 温: '溫', 游: '遊', 满: '滿', 灭: '滅', 灯: '燈', 灾: '災', 炉: '爐', 狱: '獄',
  猪: '豬', 獭: '獺', 电: '電', 疮: '瘡', 盖: '蓋', 盘: '盤', 礼: '禮', 祯: '禎', 祸: '禍', 禄: '祿',
  离: '離', 穷: '窮', 筑: '築', 箧: '篋', 纯: '純', 织: '織', 终: '終', 经: '經', 结: '結', 络: '絡',
  绝: '絕', 续: '續', 绳: '繩', 绵: '綿', 聋: '聾', 职: '職', 肃: '肅', 肠: '腸', 胜: '勝', 节: '節',
  荣: '榮', 荫: '蔭', 药: '藥', 萤: '螢', 虚: '虛', 虫: '蟲', 蚕: '蠶', 蛰: '蟄', 蜡: '蠟', 蝈: '蟈',
  蝉: '蟬', 蝼: '螻', 见: '見', 触: '觸', 誉: '譽', 记: '記', 许: '許', 讼: '訟', 词: '詞', 诸: '諸',
  谐: '諧', 谨: '謹', 谷: '穀', 负: '負', 财: '財', 贤: '賢', 败: '敗', 贪: '貪', 贵: '貴', 费: '費',
  贼: '賊', 轩: '軒', 轸: '軫', 载: '載', 运: '運', 还: '還', 进: '進', 远: '遠', 连: '連', 酱: '醬',
  钏: '釧', 钗: '釵', 钱: '錢', 银: '銀', 锋: '鋒', 错: '錯', 长: '長', 门: '門', 闭: '閉', 问: '問',
  阳: '陽', 阴: '陰', 阵: '陣', 阶: '階', 陈: '陳', 随: '隨', 难: '難', 雳: '靂', 顺: '順', 须: '須',
  颈: '頸', 题: '題', 颠: '顛', 风: '風', 马: '馬', 驼: '駝', 驿: '驛', 鱼: '魚', 鸟: '鳥', 鸠: '鳩',
  鸡: '雞', 鸣: '鳴', 鸿: '鴻', 鹊: '鵲', 鹖: '鶡', 鹰: '鷹', 麦: '麥', 黄: '黃', 齐: '齊', 龙: '龍',
};

/** Words whose traditional form differs from the per-character map. */
const PHRASES: ReadonlyArray<readonly [simplified: string, traditional: string]> = [
  ['天后', '天后'],
];

/** lunar-javascript text in traditional characters; characters already traditional pass through. */
export function toTraditionalText(text: string): string {
  let out = '';
  let i = 0;
  outer: while (i < text.length) {
    for (const [from, to] of PHRASES) {
      if (text.startsWith(from, i)) {
        out += to;
        i += from.length;
        continue outer;
      }
    }
    const ch = text[i];
    out += TRADITIONAL_TEXT_CHARS[ch] ?? ch;
    i++;
  }
  return out;
}
