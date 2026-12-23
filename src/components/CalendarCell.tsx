import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  Keyframe,
  ReduceMotion,
} from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';
import { Typography, Fonts } from '../constants/typography';
import { Duration, Offset } from '../constants/motion';
import { useMotion } from '../hooks/useMotion';
import { PressableScale } from './PressableScale';
import { Moon } from './Moon';
import { SelectionBurst } from './SelectionBurst';
import type { DayData } from '../utils/lunar';

/**
 * Selection pop: scale 0.55 -> 1 with the prototype's overshoot curve
 * (cubic-bezier(.34,1.56,.64,1)) plus a quick opacity fade-in.
 */
const popEntering = new Keyframe({
  0: { opacity: 0, transform: [{ scale: Offset.cellPopScaleFrom }] },
  30: { opacity: 1 },
  100: {
    opacity: 1,
    transform: [{ scale: 1 }],
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  },
})
  .duration(Duration.cellPop)
  .reduceMotion(ReduceMotion.System);

/** Half a day as a fraction of the lunar cycle, so each 朔 and 望 marks one day. */
const HALF_DAY = 0.5 / 29.530588;

interface CalendarCellProps {
  dayData: DayData;
  isActive: boolean;
  isToday: boolean;
  onSelectDay: (day: number) => void;
}

function CalendarCellInner({ dayData, isActive, isToday, onSelectDay }: CalendarCellProps) {
  const { colors, isDark } = useTheme();
  const { reduced } = useMotion();
  // Set in onPress so only user-initiated selection can trigger the burst.
  const pressedByUser = React.useRef(false);
  const [bursting, setBursting] = React.useState(false);
  // Selected from the start (a month step or a jump): show it as is. The pop is
  // for cells the user selects.
  const [preselected, setPreselected] = React.useState(isActive);

  const { solar, lunar, jieqi, festivalShort, phase } = dayData;
  const { day } = solar;
  const event = jieqi || festivalShort;
  // The first day of a lunar month is labelled with the month, as on a printed calendar.
  const lunarText = event || (lunar.dayNum === 1 ? `${lunar.monthCn}月` : lunar.dayCn);
  const special = !!event || lunar.dayNum === 1 || lunar.dayNum === 15;

  const handlePress = React.useCallback(() => {
    pressedByUser.current = true;
    onSelectDay(day);
  }, [onSelectDay, day]);
  const handleBurstDone = React.useCallback(() => setBursting(false), []);

  React.useEffect(() => {
    if (isActive) {
      if (pressedByUser.current && special && !reduced) setBursting(true);
    } else {
      pressedByUser.current = false;
      setBursting(false);
      setPreselected(false);
    }
  }, [isActive, special, reduced]);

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

  const showMoon = Math.min(phase, 1 - phase) < HALF_DAY || Math.abs(phase - 0.5) < HALF_DAY;
  const events = [jieqi, festivalShort].filter(Boolean).map(name => ` ${name}`).join('');

  return (
    <PressableScale
      style={styles.container}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`${solar.month}月${day}日 農曆${lunar.monthCn}月${lunar.dayCn}${events}`}
      accessibilityState={{ selected: isActive }}
    >
      {isActive ? (
        <Animated.View
          entering={preselected ? undefined : popEntering}
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.stamp }]}
        />
      ) : null}
      {isToday && !isActive ? (
        <View style={[StyleSheet.absoluteFill, styles.today, { borderColor: colors.primary }]} />
      ) : null}
      {bursting ? (
        <SelectionBurst colorA={colors.primary} colorB={colors.accent} onDone={handleBurstDone} />
      ) : null}
      {showMoon ? (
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
