import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { SimpleFonts } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';
import { Press } from '../../constants/motion';
import { meaningsFor } from '../../data/activityMeanings';
import { findUpcomingDeity, type DayData } from '../../utils/lunar';
import { CompassRose } from '../CompassRose';
import { CompatStrip } from '../CompatStrip';
import { DeityCard, UpcomingDeity } from '../DeityCard';
import { FloatingMoon } from '../FloatingMoon';
import { GlossarySheet } from '../GlossarySheet';
import { HelpIcon } from '../HelpIcon';
import { Moon } from '../Moon';
import { PressableScale } from '../PressableScale';
import { ShichenSheet } from '../ShichenSheet';
import { SimpleToday } from './SimpleHeader';

const MOON_SIZE = 72;
const SHOWN = 6;
const CORNER = 12;
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

type SheetId = 'yi' | 'ji' | 'fangwei' | 'shichen';

interface SimpleDayProps {
  day: DayData;
  /** Set when `day` isn't today. */
  onGoToday?: () => void;
  /** True for the centre panel: floats the moon. */
  animate: boolean;
  /** Off-screen panels: the centre day's moon phase, shown until they slide in. */
  heldMoonPhase?: number;
}

/** The day page of the 簡約 style: the lunar day and moon, then one section after another. */
export function SimpleDay({ day, onGoToday, animate, heldMoonPhase }: SimpleDayProps) {
  const { colors, isDark } = useTheme();
  // `sheet` keeps its value while the sheet closes, so its content stays put.
  const [sheet, setSheet] = useState<SheetId>('yi');
  const [sheetOpen, setSheetOpen] = useState(false);
  const open = (id: SheetId) => {
    setSheet(id);
    setSheetOpen(true);
  };
  const close = () => setSheetOpen(false);

  const { solar, lunar, ganzhi, clash } = day;
  const isoDate = [solar.year, String(solar.month).padStart(2, '0'), String(solar.day).padStart(2, '0')];
  const upcoming = useMemo(
    () => (day.deity ? null : findUpcomingDeity(new Date(solar.year, solar.month - 1, solar.day), 60)),
    [day.deity, solar.year, solar.month, solar.day],
  );
  const items = sheet === 'yi' || sheet === 'ji' ? meaningsFor(day[sheet]) : undefined;
  const look = { fonts: SimpleFonts, style: styles.card };

  const yiJi = (kind: 'yi' | 'ji') => {
    const name = kind === 'yi' ? '宜' : '忌';
    const list = day[kind];
    return (
      <PressableScale
        scaleTo={Press.card}
        onPress={() => open(kind)}
        style={styles.yijiCell}
        accessibilityRole="button"
        accessibilityLabel={`${name}：${list.join('、') || '無'}`}
        accessibilityHint="查看說明"
      >
        <View style={styles.titleRow}>
          <Text style={[styles.yijiTitle, { color: kind === 'yi' ? colors.primary : colors.ji }]}>{name}</Text>
          <HelpIcon size={14} color={colors.muted} />
        </View>
        <View style={styles.yijiList}>
          {list.slice(0, SHOWN).map(item => (
            <Text key={item} style={[styles.yijiItem, { color: colors.foreground }]}>{item}</Text>
          ))}
          {list.length > SHOWN ? (
            <Text style={[styles.yijiItem, { color: colors.muted }]}>+{list.length - SHOWN} 更多</Text>
          ) : null}
        </View>
      </PressableScale>
    );
  };

  const sectionTitle = (title: string, id: SheetId) => (
    <PressableScale
      onPress={() => open(id)}
      style={styles.sectionTitleRow}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={`查看「${title}」的說明`}
    >
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
      <HelpIcon size={15} color={colors.muted} />
    </PressableScale>
  );

  return (
    <View style={styles.page}>
      <CompatStrip targetSolarDate={isoDate.join('-')} compact {...look} />

      <View style={styles.meta}>
        <Text style={[styles.metaText, { color: colors.muted }]}>{isoDate.join('.')}</Text>
        {onGoToday ? <SimpleToday onPress={onGoToday} /> : null}
        <Text style={[styles.metaText, { color: colors.muted }]}>星期{WEEKDAYS[solar.weekDay]}</Text>
      </View>

      <View style={styles.hero}>
        <View style={styles.heroText}>
          <Text style={[styles.heroLabel, { color: colors.subtleText }]}>農曆 · {lunar.monthCn}月</Text>
          <Text maxFontSizeMultiplier={1} style={[styles.heroDay, { color: colors.foreground }]}>{lunar.dayCn}</Text>
          <Text style={[styles.metaText, { color: colors.muted }]}>
            {ganzhi.year}年 · {ganzhi.month}月 · {ganzhi.day}日
          </Text>
        </View>
        <FloatingMoon animate={animate}>
          <Moon phase={day.phase} heldPhase={heldMoonPhase} size={MOON_SIZE} animated theme={isDark ? 'dark' : 'light'} />
        </FloatingMoon>
      </View>

      <View style={[styles.yiji, { borderColor: colors.line }]}>
        {yiJi('yi')}
        <View style={[styles.divider, { backgroundColor: colors.line }]} />
        {yiJi('ji')}
      </View>

      <View style={styles.section}>
        {day.deity ? (
          <DeityCard deity={day.deity} {...look} />
        ) : upcoming ? (
          <UpcomingDeity
            deity={upcoming.day.deity!}
            daysAway={upcoming.daysAway}
            lunarLabel={`${upcoming.day.lunar.monthCn}月${upcoming.day.lunar.dayCn}`}
            {...look}
          />
        ) : null}
      </View>

      <View style={[styles.stats, { borderBottomColor: colors.line }]}>
        {[['五行', day.wuxing], ['沖', clash.zodiac], ['煞', clash.sha], ['宿', day.xingxiu]].map(([label, value], i) => (
          <View
            key={label}
            style={[styles.stat, i > 0 && { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: colors.line }]}
            accessible
          >
            <Text style={[styles.statLabel, { color: colors.muted }]}>{label}</Text>
            <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        {sectionTitle('吉時', 'shichen')}
        <View style={styles.hours}>
          {day.luckyHours.map(({ name, range, luck }) => (
            <View key={name} style={[styles.hour, { backgroundColor: colors.surface, borderColor: colors.line }]} accessible>
              <View style={styles.hourHead}>
                <Text style={[styles.hourName, { color: colors.foreground }]}>{name}</Text>
                <Text style={[styles.hourLuck, { color: colors.primary }]}>{luck}</Text>
              </View>
              <Text style={[styles.metaText, { color: colors.subtleText }]}>{range}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        {sectionTitle('方位', 'fangwei')}
        <CompassRose directions={day.directions} fonts={SimpleFonts} />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>彭祖百忌</Text>
        {day.pengzu.map(line => (
          <Text key={line} style={[styles.pengzu, { color: colors.subtleText }]}>· {line}</Text>
        ))}
      </View>

      <View style={[styles.clash, { backgroundColor: colors.primaryLight }]} accessible>
        <Text style={[styles.clashAnimal, { color: colors.primary }]}>{clash.zodiac}</Text>
        <View>
          <Text style={[styles.hourLuck, { color: colors.primary }]}>生肖沖煞</Text>
          <Text style={[styles.clashText, { color: colors.primary }]}>屬{clash.zodiac}者今日宜靜養</Text>
        </View>
      </View>

      <ShichenSheet visible={sheetOpen && sheet === 'shichen'} shichen={day.shichen} onClose={close} />
      <GlossarySheet
        visible={sheetOpen && sheet !== 'shichen'}
        termId={sheet === 'shichen' ? null : sheet}
        items={items}
        onClose={close}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  card: {
    borderRadius: CORNER,
  },
  meta: {
    minHeight: 28,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaText: {
    fontFamily: SimpleFonts.regular,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0.6,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    paddingTop: Spacing.xs,
  },
  heroText: {
    flex: 1,
  },
  heroLabel: {
    fontFamily: SimpleFonts.regular,
    fontSize: 12,
    lineHeight: 18,
    letterSpacing: 1.5,
  },
  heroDay: {
    fontFamily: SimpleFonts.black,
    fontSize: 76,
    lineHeight: 100,
    letterSpacing: -2,
    includeFontPadding: false,
  },
  yiji: {
    flexDirection: 'row',
    marginTop: Spacing.lg,
    borderTopWidth: 1,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    marginRight: 14,
  },
  yijiCell: {
    flex: 1,
    paddingVertical: Spacing.lg,
    paddingRight: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 10,
  },
  yijiTitle: {
    fontFamily: SimpleFonts.black,
    fontSize: 28,
    lineHeight: 36,
    includeFontPadding: false,
  },
  yijiList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 10,
    rowGap: 4,
  },
  yijiItem: {
    fontFamily: SimpleFonts.regular,
    fontSize: 14,
    lineHeight: 22,
  },
  section: {
    paddingTop: Spacing.lg,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: SimpleFonts.bold,
    fontSize: 16,
    lineHeight: 22,
  },
  stats: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    marginVertical: 14,
  },
  statLabel: {
    fontFamily: SimpleFonts.regular,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 2,
  },
  statValue: {
    fontFamily: SimpleFonts.bold,
    fontSize: 20,
    lineHeight: 28,
  },
  hours: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  hour: {
    flexGrow: 1,
    flexBasis: '45%',
    paddingVertical: 10,
    paddingHorizontal: Spacing.md,
    borderRadius: 6,
    borderWidth: StyleSheet.hairlineWidth,
  },
  hourHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  hourName: {
    fontFamily: SimpleFonts.bold,
    fontSize: 16,
    lineHeight: 22,
  },
  hourLuck: {
    fontFamily: SimpleFonts.strong,
    fontSize: 11,
    lineHeight: 16,
  },
  pengzu: {
    fontFamily: SimpleFonts.regular,
    fontSize: 13,
    lineHeight: 24,
  },
  clash: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 14,
    borderRadius: CORNER,
  },
  clashAnimal: {
    fontFamily: SimpleFonts.black,
    fontSize: 32,
    lineHeight: 40,
    includeFontPadding: false,
  },
  clashText: {
    fontFamily: SimpleFonts.bold,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
});
