import React, { useMemo, useState } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { DEITY_LABEL, deityColor, type DeityKind } from '../../constants/colors';
import { Press } from '../../constants/motion';
import { Spacing } from '../../constants/spacing';
import { SimpleFonts } from '../../constants/typography';
import { meaningsFor } from '../../data/activityMeanings';
import type { DayData } from '../../utils/lunar';
import { GlossarySheet } from '../GlossarySheet';
import { HelpIcon } from '../HelpIcon';
import { IconButton } from '../IconButton';
import { PressableScale } from '../PressableScale';
import { SimpleToday } from './SimpleHeader';

const CORNER = 12;
/** 宜 and 忌 show two lines of this many. */
const PER_LINE = 3;
const DEITY_KINDS = Object.keys(DEITY_LABEL) as DeityKind[];

interface SimpleMonthDetailsProps {
  /** The selected day. */
  dayData: DayData;
  weeks: DayData[][];
  legendOpen: boolean;
  onToggleLegend: () => void;
  onSelectDay: (day: number) => void;
  /** Set when the selected day isn't today. */
  onGoToday?: () => void;
}

/** Below the month grid of the 簡約 style: the month's 神誕, then the selected day. */
export function SimpleMonthDetails({ dayData, weeks, legendOpen, onToggleLegend, onSelectDay, onGoToday }: SimpleMonthDetailsProps) {
  const { colors } = useTheme();
  const deityDays = useMemo(() => weeks.flat().filter(d => d.isCurrentMonth && d.deity), [weeks]);

  return (
    <View style={styles.container}>
      <View style={styles.stripHead}>
        <Text style={[styles.kicker, { color: colors.muted }]}>{deityDays.length > 0 ? '本月神誕' : ''}</Text>
        <IconButton
          onPress={onToggleLegend}
          accessibilityLabel={legendOpen ? '隱藏日曆圖例' : '顯示日曆圖例'}
          variant="ghost"
        >
          <HelpIcon size={16} color={colors.muted} />
        </IconButton>
      </View>
      {legendOpen ? <Legend /> : null}
      {deityDays.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.stripScroll}
          contentContainerStyle={styles.strip}
        >
          {deityDays.map(d => {
            const { deity, kind } = d.deity!;
            const hue = deityColor(kind, colors);
            return (
              <PressableScale
                key={d.solar.day}
                scaleTo={Press.card}
                onPress={() => onSelectDay(d.solar.day)}
                style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line, borderLeftColor: hue }]}
                accessibilityRole="button"
                accessibilityLabel={`${d.solar.month}月${d.solar.day}日 ${DEITY_LABEL[kind]} ${deity}`}
              >
                <View style={styles.cardHead}>
                  <Text style={[styles.cardDay, { color: colors.foreground }]}>{d.solar.day}</Text>
                  <Text style={[styles.small, { color: colors.muted }]}>{d.lunar.dayCn}</Text>
                </View>
                <Text style={[styles.cardName, { color: hue }]} numberOfLines={1}>{deity}</Text>
                <Text style={[styles.small, { color: colors.subtleText }]}>{DEITY_LABEL[kind]}</Text>
              </PressableScale>
            );
          })}
        </ScrollView>
      ) : null}
      <SelectedDay dayData={dayData} onGoToday={onGoToday} />
    </View>
  );
}

function Legend() {
  const { colors } = useTheme();
  const entries = [
    { label: '選中', swatch: { backgroundColor: colors.stamp } },
    { label: '今日', swatch: { borderWidth: 1.5, borderColor: colors.primary } },
    { label: '節氣節日', swatch: { backgroundColor: colors.primarySoft } },
    ...DEITY_KINDS.map(kind => ({ label: DEITY_LABEL[kind], swatch: { ...styles.dot, backgroundColor: deityColor(kind, colors) } })),
  ];
  return (
    <View style={styles.legend}>
      {entries.map(({ label, swatch }) => (
        <View key={label} style={styles.legendEntry}>
          <View style={[styles.swatch, swatch]} />
          <Text style={[styles.small, { color: colors.subtleText }]}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

function SelectedDay({ dayData, onGoToday }: Pick<SimpleMonthDetailsProps, 'dayData' | 'onGoToday'>) {
  const { colors } = useTheme();
  // `term` keeps its value while the sheet closes, so its content stays put.
  const [term, setTerm] = useState<'yi' | 'ji'>('yi');
  const [open, setOpen] = useState(false);
  const { lunar, ganzhi, clash, festivals } = dayData;

  const column = (kind: 'yi' | 'ji') => {
    const name = kind === 'yi' ? '宜' : '忌';
    const items = dayData[kind];
    return (
      <PressableScale
        scaleTo={Press.card}
        onPress={() => {
          setTerm(kind);
          setOpen(true);
        }}
        style={styles.column}
        accessibilityRole="button"
        accessibilityLabel={`${name}：${items.join('、') || '無'}`}
        accessibilityHint="查看說明"
      >
        <View style={styles.columnHead}>
          <Text style={[styles.columnTitle, { color: kind === 'yi' ? colors.primary : colors.ji }]}>{name}</Text>
          <HelpIcon size={13} color={colors.muted} />
        </View>
        {[items.slice(0, PER_LINE), items.slice(PER_LINE, 2 * PER_LINE)].map((line, i) => (
          <Text key={i} style={[styles.columnText, { color: colors.subtleText }]} numberOfLines={1}>
            {line.join(' · ')}
          </Text>
        ))}
      </PressableScale>
    );
  };

  return (
    <View style={[styles.selected, { backgroundColor: colors.surface, borderTopColor: colors.divider }]}>
      <View style={styles.selectedHead}>
        <View style={styles.selectedDate}>
          <Text style={[styles.selectedTitle, { color: colors.foreground }]} numberOfLines={1}>
            {lunar.monthCn}月{lunar.dayCn}
            {festivals.length > 0 ? <Text style={{ color: colors.festival }}>　{festivals[0]}</Text> : null}
          </Text>
          <Text style={[styles.columnText, { color: colors.subtleText }]}>
            {ganzhi.year}年 · {ganzhi.month}月 · {ganzhi.day}日
          </Text>
        </View>
        <Text style={[styles.columnText, { color: colors.subtleText }]}>{clash.emoji} 沖{clash.zodiac}</Text>
        {onGoToday ? <SimpleToday onPress={onGoToday} /> : null}
      </View>
      <View style={styles.columns}>
        {column('yi')}
        {column('ji')}
      </View>
      <GlossarySheet visible={open} termId={term} items={meaningsFor(dayData[term])} onClose={() => setOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
  },
  stripHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: Spacing.xl,
    paddingRight: Spacing.md,
  },
  kicker: {
    fontFamily: SimpleFonts.strong,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1.6,
  },
  small: {
    fontFamily: SimpleFonts.regular,
    fontSize: 11,
    lineHeight: 16,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.md,
    rowGap: Spacing.xs,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  legendEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  swatch: {
    width: 12,
    height: 12,
    borderRadius: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  stripScroll: {
    // A horizontal ScrollView grows by default, which stretched the cards on tall screens.
    flexGrow: 0,
  },
  strip: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  card: {
    // Equal heights in the row: tells PressableScale to fill the stretched height.
    alignSelf: 'stretch',
    minWidth: 130,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: CORNER,
    borderWidth: 1,
    borderLeftWidth: 3,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  cardDay: {
    fontFamily: SimpleFonts.black,
    fontSize: 18,
    lineHeight: 22,
  },
  cardName: {
    fontFamily: SimpleFonts.bold,
    fontSize: 13,
    lineHeight: 18,
  },
  selected: {
    flexGrow: 1,
    borderTopWidth: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  selectedHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  selectedDate: {
    flex: 1,
  },
  selectedTitle: {
    fontFamily: SimpleFonts.bold,
    fontSize: 15,
    lineHeight: 22,
  },
  columns: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  column: {
    flex: 1,
    paddingVertical: Spacing.xs,
  },
  columnHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  columnTitle: {
    fontFamily: SimpleFonts.black,
    fontSize: 17,
    lineHeight: 26,
  },
  columnText: {
    fontFamily: SimpleFonts.regular,
    fontSize: 12,
    lineHeight: 18,
  },
});
