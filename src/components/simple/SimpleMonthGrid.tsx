import React, { useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import { deityColor } from '../../constants/colors';
import { SimpleFonts } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';
import { useCellSelection } from '../../hooks/useCellSelection';
import { dayCellLabel, isNewOrFullMoon } from '../../utils/calendarCell';
import type { DayData } from '../../utils/lunar';
import { Moon } from '../Moon';
import { PressableScale } from '../PressableScale';
import { SelectionBurst } from '../SelectionBurst';

export const SIMPLE_WEEK_HEADER_HEIGHT = 30;
const CORNER = 12;
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

interface SimpleMonthGridProps {
  weeks: DayData[][];
  selectedDay: number;
  /** Day of the month, or 0 when today is in another month. */
  today: number;
  onSelectDay: (day: number) => void;
  /** Height of the days, shared by every month, so 4, 5 and 6 weeks take the same space. */
  height: number;
}

/** Month grid of the 簡約 style. */
export function SimpleMonthGrid({ weeks, selectedDay, today, onSelectDay, height }: SimpleMonthGridProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.grid}>
      <View style={styles.weekHeader} accessibilityRole="header">
        {WEEKDAYS.map(day => (
          <Text
            key={day}
            maxFontSizeMultiplier={1.15}
            style={[styles.weekDay, { color: colors.muted }]}
            accessibilityLabel={`星期${day}`}
          >
            {day}
          </Text>
        ))}
      </View>
      <View style={{ height }}>
        {weeks.map((week, i) => (
          <View key={i} style={styles.week}>
            {week.map(dayData => {
              const { month, day } = dayData.solar;
              const inMonth = dayData.isCurrentMonth;
              return (
                <Cell
                  key={`${month}-${day}`}
                  dayData={dayData}
                  isActive={inMonth && day === selectedDay}
                  isToday={inMonth && day === today}
                  onSelectDay={onSelectDay}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

interface CellProps {
  dayData: DayData;
  isActive: boolean;
  isToday: boolean;
  onSelectDay: (day: number) => void;
}

const Cell = React.memo(function Cell({ dayData, isActive, isToday, onSelectDay }: CellProps) {
  const { colors, isDark } = useTheme();
  const { solar, lunar, jieqi, festivalShort, deity, phase } = dayData;
  const { day } = solar;
  const event = jieqi || festivalShort;
  const special = !!event || lunar.dayNum === 1 || lunar.dayNum === 15;
  const select = useCallback(() => onSelectDay(day), [onSelectDay, day]);
  const { press, bursting, endBurst, entering } = useCellSelection(isActive, special, select);

  const deityHue = !event && deity ? deityColor(deity.kind, colors) : null;
  const lunarColor = isActive
    ? colors.onStamp
    : event ? colors.festival : deityHue ?? (lunar.dayNum === 1 ? colors.foreground : colors.muted);
  const text = (
    <>
      <Text maxFontSizeMultiplier={1.15} style={[styles.dayNumber, { color: isActive ? colors.onStamp : colors.foreground }]}>
        {day}
      </Text>
      <Text
        maxFontSizeMultiplier={1.15}
        style={[styles.lunarText, (special || deityHue) && styles.special, { color: lunarColor }]}
        numberOfLines={1}
      >
        {event || deity?.deity || lunar.dayCn}
      </Text>
    </>
  );

  if (!dayData.isCurrentMonth) return <View style={[styles.cell, styles.dimmed]}>{text}</View>;

  return (
    // Lift the selected cell so its burst isn't covered.
    <View style={[styles.cell, isActive && styles.lifted]}>
      <PressableScale
        onPress={press}
        style={[
          styles.day,
          !isActive && event ? { backgroundColor: jieqi ? colors.primarySoft : colors.festivalLight } : null,
          !isActive && isToday && { borderWidth: 1.5, borderColor: colors.primary },
        ]}
        accessibilityRole="button"
        accessibilityLabel={dayCellLabel(dayData)}
        accessibilityState={{ selected: isActive }}
      >
        {isActive ? (
          <Animated.View entering={entering} style={[StyleSheet.absoluteFill, styles.selected, { backgroundColor: colors.stamp }]} />
        ) : null}
        {bursting ? <SelectionBurst colorA={colors.primary} colorB={colors.accent} onDone={endBurst} /> : null}
        {deityHue && !isActive ? <View style={[styles.deityDot, { backgroundColor: deityHue }]} /> : null}
        {isNewOrFullMoon(phase) ? (
          <View style={styles.moon}>
            <Moon phase={phase} size={10} theme={isActive || isDark ? 'dark' : 'light'} />
          </View>
        ) : null}
        {text}
      </PressableScale>
    </View>
  );
});

const styles = StyleSheet.create({
  grid: {
    paddingHorizontal: Spacing.lg,
  },
  weekHeader: {
    height: SIMPLE_WEEK_HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
  },
  weekDay: {
    flex: 1,
    textAlign: 'center',
    fontFamily: SimpleFonts.bold,
    fontSize: 13,
    lineHeight: 18,
  },
  week: {
    flex: 1,
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    padding: 1,
    alignItems: 'stretch',
    justifyContent: 'center',
  },
  lifted: {
    zIndex: 1,
  },
  dimmed: {
    alignItems: 'center',
    opacity: 0.35,
  },
  day: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: CORNER,
  },
  selected: {
    borderRadius: CORNER,
  },
  dayNumber: {
    fontFamily: SimpleFonts.bold,
    fontSize: 18,
    lineHeight: 23,
    includeFontPadding: false,
  },
  lunarText: {
    fontFamily: SimpleFonts.regular,
    fontSize: 11,
    lineHeight: 15,
    includeFontPadding: false,
  },
  special: {
    fontFamily: SimpleFonts.strong,
  },
  deityDot: {
    position: 'absolute',
    top: 4,
    left: 6,
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  moon: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
});
