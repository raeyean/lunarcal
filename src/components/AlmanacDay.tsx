import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';
import { DigitBox, Fonts, Typography } from '../constants/typography';
import { Spacing } from '../constants/spacing';
import { Duration, Offset, Press, Stagger } from '../constants/motion';
import { useMotion } from '../hooks/useMotion';
import { usePanelEntrance } from '../hooks/usePanelEntrance';
import { almanacColumns } from '../utils/almanacColumns';
import { findUpcomingDeity, type DayData } from '../utils/lunar';
import { meaningsFor, type ActivityMeaning } from '../data/activityMeanings';
import { getEventDescription } from '../data/eventDescriptions';
import { BigNumeral } from './BigNumeral';
import { CompassRose } from './CompassRose';
import { CompatStrip } from './CompatStrip';
import { DeityCard, UpcomingDeity } from './DeityCard';
import { GlossarySheet, type GlossaryTermId } from './GlossarySheet';
import { Moon } from './Moon';
import { PressableScale } from './PressableScale';
import { RiseIn } from './RiseIn';
import { FRAME, RuledCell, RuledRow, RuledTable } from './Ruled';
import { SEAL_SIZE, Seal } from './Seal';
import { ShichenSheet } from './ShichenSheet';
import { TodayStamp } from './TodayStamp';
import { VerticalText } from './VerticalText';

interface AlmanacDayProps {
  day: DayData;
  openGlossaryTerm?: 'yi' | 'ji' | null;
  onGlossaryOpened?: () => void;
  /** Set when `day` isn't today. */
  onGoToday?: () => void;
  /**
   * True for the centre panel: plays the plain entrance on mount and floats the
   * moon. Off-screen prev/next panels mount static; they play the directional
   * entrance when a swipe commit starts toward them (#29).
   */
  animate?: boolean;
  /** Off-screen panels: the centre day's moon phase, shown until the entrance plays. */
  heldMoonPhase?: number;
}

const MAX_NUMERAL = 214;
const META_DELAY = 40;
const META_DURATION = 300;
const MOON_SIZE = 40;
const MOON_FLOAT_PX = 3;
const MOON_FLOAT_HALF_CYCLE = 2100;
const TABLE_MARGIN = 18;
const YIJI_PADDING = 12;
const YIJI_COLUMN = 31;
const MAX_YIJI_COLUMNS = 3;

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

/**
 * Solar day numeral. Fades in on mount when `animate` (first open, tab
 * switch); rolls in from the swipe direction when a swipe commit starts toward
 * its panel (#23, #29).
 */
function HeroNumeral({ value, size, animate }: { value: number; size: number; animate: boolean }) {
  const { colors } = useTheme();
  const { reduced, spring, timing } = useMotion();
  const y = useSharedValue(0);
  const opacity = useSharedValue(animate ? 0 : 1);
  const rollTiming = useMemo(() => timing(Duration.heroRoll), [timing]);
  const height = size * DigitBox.height;

  useEffect(() => {
    if (!animate) return;
    opacity.set(withTiming(1, timing(META_DURATION)));
    // Mount-only: later plays come from the swipe commit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const roll = useCallback((dir: -1 | 1) => {
    'worklet';
    if (reduced) return;
    y.set(dir * Offset.heroRollFraction * height);
    opacity.set(0);
    y.set(withSpring(0, spring));
    opacity.set(withTiming(1, rollTiming));
  }, [reduced, spring, rollTiming, height, y, opacity]);
  usePanelEntrance(roll);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateY: y.get() }],
  }));

  return (
    <View style={{ height, overflow: 'hidden' }}>
      <Animated.View style={style}>
        <BigNumeral value={value} size={size} color={colors.primary} />
      </Animated.View>
    </View>
  );
}

/** Gentle vertical float for the hero moon; static when reduced or not animating. */
function FloatingMoon({ animate, children }: { animate: boolean; children: React.ReactNode }) {
  const { reduced } = useMotion();
  const y = useSharedValue(0);

  useEffect(() => {
    if (!animate || reduced) {
      cancelAnimation(y);
      y.set(0);
      return;
    }
    // Ease out of rest instead of jumping: `animate` turns on when a swiped-in
    // panel becomes the centre, in full view (#29).
    y.set(withSequence(
      withTiming(-MOON_FLOAT_PX, {
        duration: MOON_FLOAT_HALF_CYCLE / 2,
        easing: Easing.out(Easing.sin),
      }),
      withRepeat(
        withTiming(MOON_FLOAT_PX, {
          duration: MOON_FLOAT_HALF_CYCLE,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true,
      ),
    ));
    return () => cancelAnimation(y);
  }, [animate, reduced, y]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** 宜 or 忌 half of the table: seal, then vertical columns from the right. */
function YiJiCell({ kind, items, maxColumns, animate, last, onPress }: {
  kind: 'yi' | 'ji';
  items: string[];
  maxColumns: number;
  animate: boolean;
  last?: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const { columns, hidden } = almanacColumns(items, maxColumns);
  const name = kind === 'yi' ? '宜' : '忌';

  return (
    <View style={[styles.yijiCell, !last && { borderRightWidth: 1, borderRightColor: colors.rule }]}>
      <PressableScale
        scaleTo={Press.card}
        onPress={onPress}
        style={styles.yijiBody}
        accessibilityRole="button"
        accessibilityLabel={`${name}：${items.join('、') || '無'}`}
        accessibilityHint="查看說明"
      >
        <View style={styles.sealColumn}>
          <Seal kind={kind} />
          {hidden > 0 ? (
            <Text style={[Typography.subtitle, styles.more, { color: colors.muted }]}>+{hidden}</Text>
          ) : null}
        </View>
        <View style={styles.columns}>
          {columns.map((column, i) => (
            <RiseIn
              key={column.join()}
              delay={Stagger.base + i * 2 * Stagger.list}
              duration={Duration.listItem}
              animate={animate}
              style={styles.column}
            >
              {column.map(item => (
                <VerticalText key={item} text={item} textStyle={[styles.yijiChar, { color: colors.foreground }]} />
              ))}
            </RiseIn>
          ))}
        </View>
      </PressableScale>
    </View>
  );
}

type SheetId = GlossaryTermId | 'shichen';

/** The day page: solar day, lunar date and moon over the full almanac table. Every cell opens its details. */
export function AlmanacDay({
  day,
  openGlossaryTerm,
  onGlossaryOpened,
  onGoToday,
  animate = true,
  heldMoonPhase,
}: AlmanacDayProps) {
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  // `sheet` keeps its value while the sheet closes, so its content stays put.
  const [sheet, setSheet] = useState<SheetId>('yi');
  const [sheetOpen, setSheetOpen] = useState(false);
  const open = (id: SheetId) => {
    setSheet(id);
    setSheetOpen(true);
  };
  const close = () => setSheetOpen(false);

  useEffect(() => {
    if (!openGlossaryTerm) return;
    setSheet(openGlossaryTerm);
    setSheetOpen(true);
    onGlossaryOpened?.();
  }, [openGlossaryTerm, onGlossaryOpened]);

  const { solar, tongshu, directions, shichen } = day;
  const isoDate = `${solar.year}-${String(solar.month).padStart(2, '0')}-${String(solar.day).padStart(2, '0')}`;
  const upcoming = useMemo(
    () => (day.deity ? null : findUpcomingDeity(new Date(solar.year, solar.month - 1, solar.day), 60)),
    [day.deity, solar.year, solar.month, solar.day],
  );

  const cellInner = (width - 2 * TABLE_MARGIN - 2 * FRAME) / 2 - 2 * YIJI_PADDING - SEAL_SIZE - Spacing.xs;
  const maxColumns = Math.min(MAX_YIJI_COLUMNS, Math.floor(cellInner / YIJI_COLUMN));

  const todayEvents = [day.festivalShort, day.deity?.deity].filter(Boolean).join(' ');
  const luckyNames = shichen.filter(s => s.luck === '吉').map(s => s.name).join('、');

  const items = useMemo((): ActivityMeaning[] | undefined => {
    switch (sheet) {
      case 'yi': return meaningsFor(day.yi);
      case 'ji': return meaningsFor(day.ji);
      case 'tongshu': return tongshuItems(day);
      case 'jieqi': {
        const name = day.jieqi ?? day.nextJieqi?.name;
        return name ? [{ name, meaning: getEventDescription(name) ?? '' }] : undefined;
      }
      case 'shendan':
        return day.festivals.map(name => ({ name, meaning: getEventDescription(name) ?? '' }));
      default: return undefined;
    }
  }, [sheet, day]);

  return (
    <View style={styles.page}>
      <View style={styles.hero}>
        <VerticalText
          text={`${day.lunar.monthCn}月${day.lunar.dayCn}`}
          textStyle={[styles.sideChar, { color: colors.foreground }]}
          style={styles.side}
        />
        <HeroNumeral value={solar.day} size={Math.min(width * 0.54, MAX_NUMERAL)} animate={animate} />
        <View style={[styles.side, styles.rightSide]}>
          <VerticalText
            text={`星期${WEEKDAYS[solar.weekDay]}`}
            textStyle={[styles.sideChar, { color: colors.primary }]}
          />
          <FloatingMoon animate={animate}>
            <Moon
              phase={day.phase}
              heldPhase={heldMoonPhase}
              size={MOON_SIZE}
              animated
              theme={isDark ? 'dark' : 'light'}
            />
          </FloatingMoon>
        </View>
      </View>

      <RiseIn delay={META_DELAY} duration={META_DURATION} animate={animate} style={styles.meta}>
        <Text style={[styles.metaText, { color: colors.subtleText }]}>
          {day.ganzhi.month}月　{day.ganzhi.day}日　{tongshu.zhiXing}日
        </Text>
        {onGoToday ? <TodayStamp onPress={onGoToday} style={styles.today} /> : null}
      </RiseIn>

      <View style={styles.compat}>
        <CompatStrip targetSolarDate={isoDate} compact />
      </View>

      <RuledTable style={styles.table}>
        <RuledRow first style={styles.yijiRow}>
          <YiJiCell kind="yi" items={day.yi} maxColumns={maxColumns} animate={animate} onPress={() => open('yi')} />
          <YiJiCell kind="ji" items={day.ji} maxColumns={maxColumns} animate={animate} onPress={() => open('ji')} last />
        </RuledRow>

        <RuledRow style={styles.row}>
          <RuledCell label="五行" value={day.nayin} onPress={() => open('tongshu')} />
          <RuledCell label="沖" value={day.clash.zodiac} onPress={() => open('tongshu')} />
          <RuledCell label="煞" value={day.clash.sha} onPress={() => open('tongshu')} />
          <RuledCell label="宿" value={day.xingxiu} onPress={() => open('tongshu')} last />
        </RuledRow>

        <RuledRow style={styles.row}>
          <PressableScale
            scaleTo={Press.card}
            onPress={() => open('shichen')}
            style={styles.hours}
            accessibilityRole="button"
            accessibilityLabel={`吉時：${luckyNames || '無'}`}
            accessibilityHint="查看十二時辰"
          >
            {shichen.map((s, i) => {
              const lucky = s.luck === '吉';
              return (
                <View
                  key={s.name}
                  style={[
                    styles.hour,
                    i < shichen.length - 1 && { borderRightWidth: 1, borderRightColor: colors.rule },
                    lucky && { backgroundColor: colors.stamp },
                  ]}
                >
                  <Text maxFontSizeMultiplier={1.15} style={[styles.hourText, { color: lucky ? colors.onStamp : colors.foreground }]}>
                    {s.name[0]}
                  </Text>
                  <Text maxFontSizeMultiplier={1.15} style={[styles.hourText, { color: lucky ? colors.onStamp : colors.foreground }]}>
                    {s.luck}
                  </Text>
                </View>
              );
            })}
          </PressableScale>
        </RuledRow>

        <RuledRow style={styles.row}>
          <RuledCell label="財神" value={directions.財神} onPress={() => open('fangwei')} />
          <RuledCell label="喜神" value={directions.喜神} onPress={() => open('fangwei')} />
          <RuledCell label="福神" value={directions.福神} onPress={() => open('fangwei')} last />
        </RuledRow>

        <RuledRow style={styles.row}>
          {day.jieqi ? (
            <RuledCell label="今日節氣" value={day.jieqi} onPress={() => open('jieqi')} />
          ) : (
            <RuledCell
              label="下個節氣"
              value={day.nextJieqi ? `${day.nextJieqi.name} ${day.nextJieqi.date}` : '—'}
              onPress={() => open('jieqi')}
            />
          )}
          {todayEvents ? (
            <RuledCell label="今日節慶" value={todayEvents} onPress={() => open('shendan')} last />
          ) : (
            <RuledCell
              label="下個神誕"
              value={upcoming ? `${upcoming.day.deity!.deity} ${upcoming.day.solar.month}月${upcoming.day.solar.day}日` : '—'}
              onPress={() => open('shendan')}
              last
            />
          )}
        </RuledRow>
      </RuledTable>

      <ShichenSheet visible={sheetOpen && sheet === 'shichen'} shichen={shichen} onClose={close} />
      <GlossarySheet
        visible={sheetOpen && sheet !== 'shichen'}
        termId={sheet === 'shichen' ? null : sheet}
        items={items}
        onClose={close}
      >
        {sheet === 'fangwei' ? (
          <>
            <CompassRose directions={directions} size={240} />
            <View style={styles.directions}>
              {Object.entries(directions).map(([name, dir]) => (
                <Text key={name} style={[Typography.body, { color: colors.subtleText }]}>{name} {dir}</Text>
              ))}
            </View>
          </>
        ) : sheet === 'shendan' && day.deity ? (
          <DeityCard deity={day.deity} />
        ) : sheet === 'shendan' && upcoming ? (
          <UpcomingDeity
            deity={upcoming.day.deity!}
            daysAway={upcoming.daysAway}
            lunarLabel={`${upcoming.day.lunar.monthCn}月${upcoming.day.lunar.dayCn}`}
          />
        ) : null}
      </GlossarySheet>
    </View>
  );
}

/** The almanac details that don't fit in the table. */
function tongshuItems(day: DayData): ActivityMeaning[] {
  const { tongshu, clash } = day;
  return [
    { name: '納音五行', meaning: day.nayin },
    { name: '沖煞', meaning: `沖${clash.description}，${clash.direction}` },
    { name: '值日', meaning: `${tongshu.zhiXing}日，${tongshu.tianShenType}${tongshu.tianShen}（${tongshu.tianShenLuck}）` },
    { name: '二十八宿', meaning: `${tongshu.xiu}宿（${tongshu.xiuLuck}）。${tongshu.xiuSong}` },
    { name: '彭祖百忌', meaning: day.pengzu.join('\n') },
    { name: '胎神', meaning: tongshu.taishen },
    { name: '吉神宜趨', meaning: tongshu.jiShen.join('、') },
    { name: '凶煞宜忌', meaning: tongshu.xiongSha.join('、') },
  ].filter(item => item.meaning);
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
  },
  hero: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: Spacing.sm,
  },
  side: {
    width: 40,
    alignItems: 'center',
  },
  rightSide: {
    gap: 14,
  },
  sideChar: {
    fontFamily: Fonts.bold,
    fontSize: 27,
    lineHeight: 34,
    includeFontPadding: false,
  },
  meta: {
    marginTop: Spacing.sm,
    minHeight: 30,
    justifyContent: 'center',
  },
  metaText: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  today: {
    position: 'absolute',
    right: TABLE_MARGIN,
  },
  compat: {
    marginHorizontal: TABLE_MARGIN,
  },
  table: {
    flexGrow: 1,
    marginHorizontal: TABLE_MARGIN,
    marginTop: Spacing.xs,
  },
  row: {
    flexGrow: 1,
  },
  yijiRow: {
    flexGrow: 3,
  },
  yijiCell: {
    flex: 1,
  },
  yijiBody: {
    flexGrow: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: YIJI_PADDING,
  },
  sealColumn: {
    alignItems: 'center',
  },
  more: {
    marginTop: Spacing.xs,
  },
  columns: {
    flexDirection: 'row-reverse',
  },
  column: {
    width: YIJI_COLUMN,
    alignItems: 'center',
    gap: Spacing.md,
  },
  yijiChar: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    includeFontPadding: false,
  },
  hours: {
    flex: 1,
    flexDirection: 'row',
  },
  hour: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
  },
  hourText: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    lineHeight: 23,
    includeFontPadding: false,
  },
  directions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: Spacing.lg,
  },
});
