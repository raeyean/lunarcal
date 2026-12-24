import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Typography } from '../constants/typography';
import { Duration, Offset } from '../constants/motion';
import { meaningsFor } from '../data/activityMeanings';
import type { DayData } from '../utils/lunar';
import { BigNumeral } from './BigNumeral';
import { GlossarySheet } from './GlossarySheet';
import { PressableScale } from './PressableScale';
import { RiseIn } from './RiseIn';
import { TodayStamp } from './TodayStamp';

const SHOWN = 3;
const LINE = 28;
/** 宜 and 忌 are separate buttons: the smallest size that taps reliably. */
const TARGET = 44;
/** The 忌 target has its own space below the text, so the bottom needs almost none. */
const PADDING_TOP = 9;
const PADDING_BOTTOM = 1;
export const DAY_SUMMARY_HEIGHT = PADDING_TOP + LINE + 2 * TARGET + PADDING_BOTTOM;

interface DaySummaryProps {
  dayData: DayData;
  /** Set when `dayData` isn't today. */
  onGoToday?: () => void;
}

/** The selected day under the month grid. 宜 and 忌 open their full lists. */
export function DaySummary({ dayData, onGoToday }: DaySummaryProps) {
  const { colors } = useTheme();
  // `term` keeps its value while the sheet closes, so its content stays put.
  const [term, setTerm] = useState<'yi' | 'ji'>('yi');
  const [open, setOpen] = useState(false);
  const { solar, lunar, ganzhi, clash } = dayData;
  const date = `${solar.year}-${solar.month}-${solar.day}`;
  // Rises when another day is selected, not together with the page's own entrance.
  const [firstDate] = useState(date);

  const line = (kind: 'yi' | 'ji') => {
    const name = kind === 'yi' ? '宜' : '忌';
    const items = dayData[kind];
    return (
      <PressableScale
        onPress={() => {
          setTerm(kind);
          setOpen(true);
        }}
        style={styles.target}
        accessibilityRole="button"
        accessibilityLabel={`${name}：${items.join('、') || '無'}`}
        accessibilityHint="查看說明"
      >
        <Text style={[styles.text, { color: colors.foreground }]} numberOfLines={1}>
          <Text style={{ color: kind === 'yi' ? colors.primary : colors.ji }}>{name}</Text>
          {items.slice(0, SHOWN).map(item => `　${item}`).join('')}
        </Text>
      </PressableScale>
    );
  };

  return (
    <View>
      <RiseIn
        key={date}
        style={styles.row}
        duration={Duration.panelRise}
        offset={Offset.panelY}
        animate={date !== firstDate}
      >
        <View style={styles.numeral}>
          <BigNumeral value={solar.day} size={52} color={colors.primary} />
        </View>
        <View style={styles.lines}>
          <Text style={[styles.text, { color: colors.foreground }]} numberOfLines={1}>
            {lunar.monthCn}月{lunar.dayCn}　{ganzhi.day}日　沖{clash.zodiac}
          </Text>
          {line('yi')}
          {line('ji')}
        </View>
        {onGoToday ? <TodayStamp vertical onPress={onGoToday} /> : null}
      </RiseIn>

      <GlossarySheet
        visible={open}
        termId={term}
        items={meaningsFor(dayData[term])}
        onClose={() => setOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: PADDING_TOP,
    paddingBottom: PADDING_BOTTOM,
    paddingHorizontal: 12,
    minHeight: DAY_SUMMARY_HEIGHT,
  },
  numeral: {
    width: 64,
    marginRight: 10,
    alignItems: 'center',
  },
  lines: {
    flex: 1,
  },
  target: {
    minHeight: TARGET,
    justifyContent: 'center',
  },
  text: {
    ...Typography.dateSummary,
    lineHeight: LINE,
  },
});
