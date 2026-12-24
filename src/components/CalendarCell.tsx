import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';
import { Typography, Fonts } from '../constants/typography';
import { useCellSelection } from '../hooks/useCellSelection';
import { dayCellLabel, isNewOrFullMoon } from '../utils/calendarCell';
import { PressableScale } from './PressableScale';
import { Moon } from './Moon';
import { SelectionBurst } from './SelectionBurst';
import type { DayData } from '../utils/lunar';

interface CalendarCellProps {
  dayData: DayData;
  isActive: boolean;
  isToday: boolean;
  onSelectDay: (day: number) => void;
}

function CalendarCellInner({ dayData, isActive, isToday, onSelectDay }: CalendarCellProps) {
  const { colors, isDark } = useTheme();
  const { solar, lunar, jieqi, festivalShort, phase } = dayData;
  const { day } = solar;
  const event = jieqi || festivalShort;
  // The first day of a lunar month is labelled with the month, as on a printed calendar.
  const lunarText = event || (lunar.dayNum === 1 ? `${lunar.monthCn}月` : lunar.dayCn);
  const special = !!event || lunar.dayNum === 1 || lunar.dayNum === 15;

  const select = React.useCallback(() => onSelectDay(day), [onSelectDay, day]);
  const { press, bursting, endBurst, entering } = useCellSelection(isActive, special, select);

  const color = isActive
    ? colors.onStamp
    : event || solar.weekDay === 0 ? colors.primary : colors.foreground;
  const text = (
    <>
      <Text maxFontSizeMultiplier={1.15} style={[styles.dayNumber, { color }]}>{day}</Text>
      <Text
        maxFontSizeMultiplier={1.15}
        style={[styles.lunarText, { color }, !!event && styles.event]}
        numberOfLines={1}
      >
        {lunarText}
      </Text>
    </>
  );

  if (!dayData.isCurrentMonth) {
    return <View style={[styles.container, styles.dimmed]}>{text}</View>;
  }

  return (
    <PressableScale
      style={styles.container}
      onPress={press}
      accessibilityRole="button"
      accessibilityLabel={dayCellLabel(dayData)}
      accessibilityState={{ selected: isActive }}
    >
      {isActive ? (
        <Animated.View
          entering={entering}
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.stamp }]}
        />
      ) : null}
      {isToday && !isActive ? (
        <View style={[StyleSheet.absoluteFill, styles.today, { borderColor: colors.primary }]} />
      ) : null}
      {bursting ? (
        <SelectionBurst colorA={colors.primary} colorB={colors.accent} onDone={endBurst} />
      ) : null}
      {isNewOrFullMoon(phase) ? (
        <View style={styles.miniMoon}>
          <Moon phase={phase} size={11} theme={isActive || isDark ? 'dark' : 'light'} />
        </View>
      ) : null}
      {text}
    </PressableScale>
  );
}

export const CalendarCell = React.memo(CalendarCellInner);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumber: {
    ...Typography.calendarDay,
    includeFontPadding: false,
  },
  lunarText: {
    ...Typography.lunarDateCell,
    includeFontPadding: false,
  },
  event: {
    fontFamily: Fonts.bold,
  },
  dimmed: {
    opacity: 0.35,
  },
  today: {
    borderWidth: 2,
  },
  miniMoon: {
    position: 'absolute',
    top: 3,
    right: 3,
  },
});
