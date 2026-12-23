import React, { useMemo, useState } from 'react';
import { ScrollView, View, StyleSheet, useWindowDimensions } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AlmanacBand, BAND_HEIGHT } from '../components/AlmanacBand';
import { TAB_BAR_HEIGHT } from '../components/BottomTabBar';
import { CalendarGrid } from '../components/CalendarGrid';
import { DAY_SUMMARY_HEIGHT, DaySummary } from '../components/DaySummary';
import { MONTH_EVENTS_HEIGHT, MonthEvents } from '../components/MonthEvents';
import { FRAME, RuledRow } from '../components/Ruled';
import { SwipePanel } from '../components/SwipePanel';
import { WEEK_HEADER_HEIGHT, WeekHeader } from '../components/WeekHeader';
import { useTheme } from '../context/ThemeContext';
import { getMonthDays, getChineseMonthName, getDayData } from '../utils/lunar';
import { useSwipeGesture } from '../hooks/useSwipeGesture';
import { getPrevMonth, getNextMonth } from '../utils/dateHelpers';
import { Spacing } from '../constants/spacing';

const MARGIN = 14;
/** Everything on the page that isn't the day grid, including the torn edge and gaps. */
const CHROME =
  BAND_HEIGHT + Spacing.lg + WEEK_HEADER_HEIGHT + DAY_SUMMARY_HEIGHT + MONTH_EVENTS_HEIGHT +
  3 * FRAME + Spacing.lg + TAB_BAR_HEIGHT;
/** The grid fills the page, but six weeks must stay readable on a small phone. */
const MIN_GRID = 6 * 54;
const MAX_GRID = 5 * 88;

interface CalendarScreenProps {
  year: number;
  month: number;
  selectedDay: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDay: (day: number) => void;
  /** Set when the selected day isn't today. */
  onGoToday?: () => void;
}

const noop = () => {};

export function CalendarScreen({
  year, month, selectedDay,
  onPrevMonth, onNextMonth, onSelectDay, onGoToday,
}: CalendarScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const gridHeight = Math.min(Math.max(height - insets.top - insets.bottom - CHROME, MIN_GRID), MAX_GRID);

  // Panels are placed by slot: months from the month the screen mounted with.
  // The screen isn't remounted on a month step, so the incoming panel keeps
  // its title rise running across the swap (#29).
  const [anchor] = useState(() => year * 12 + month);
  const slot = year * 12 + month - anchor;
  const { gesture, x, commit, triggerPrev, triggerNext, screenWidth } = useSwipeGesture({
    onSwipeLeft: onNextMonth,
    onSwipeRight: onPrevMonth,
    slot,
  });

  const { year: prevYear, month: prevMonth } = getPrevMonth(year, month);
  const { year: nextYear, month: nextMonth } = getNextMonth(year, month);

  const selectedDayData = useMemo(() => getDayData(year, month, selectedDay, month), [year, month, selectedDay]);
  const weeks = useMemo(() => getMonthDays(year, month), [year, month]);

  // Neighbours preselect day 1, which is where a month step lands, so the
  // selection doesn't change (and pop) after the swap.
  const renderMonthPanel = (y: number, m: number, sd: number, panelSlot: number) => {
    const isCenter = panelSlot === slot;

    return (
      <SwipePanel
        key={`${y}-${m}`}
        x={x}
        commit={commit}
        slot={panelSlot}
        width={screenWidth}
        active={isCenter}
      >
        <AlmanacBand
          title={getChineseMonthName(y, m)}
          prev={{ onPress: isCenter ? triggerPrev : noop, label: '上一月' }}
          next={{ onPress: isCenter ? triggerNext : noop, label: '下一月' }}
          animate={isCenter}
        />
        <View style={[styles.grid, { borderColor: colors.frame }]}>
          <WeekHeader />
          <CalendarGrid
            weeks={isCenter ? weeks : getMonthDays(y, m)}
            selectedDay={sd}
            onSelectDay={isCenter ? onSelectDay : noop}
            year={y}
            month={m}
            height={gridHeight}
          />
        </View>
      </SwipePanel>
    );
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      alwaysBounceVertical={false}
    >
      <View style={styles.swipeArea}>
        <GestureDetector gesture={gesture}>
          <Animated.View style={[styles.panelRow, { width: screenWidth }]}>
            {renderMonthPanel(prevYear, prevMonth, 1, slot - 1)}
            {renderMonthPanel(year, month, selectedDay, slot)}
            {renderMonthPanel(nextYear, nextMonth, 1, slot + 1)}
          </Animated.View>
        </GestureDetector>
      </View>
      {/* Continues the grid's frame, but stays put while months slide. */}
      <View style={[styles.details, { borderColor: colors.frame }]}>
        <DaySummary dayData={selectedDayData} onGoToday={onGoToday} />
        <RuledRow>
          {/* Keyed per month so its scroll resets. */}
          <MonthEvents
            key={`${year}-${month}`}
            weeks={weeks}
            width={screenWidth - 2 * MARGIN - 2 * FRAME}
            onSelectDay={onSelectDay}
          />
        </RuledRow>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: Spacing.lg,
  },
  swipeArea: {
    overflow: 'hidden',
  },
  panelRow: {
    flexDirection: 'row',
  },
  grid: {
    marginHorizontal: MARGIN,
    marginTop: Spacing.sm,
    borderWidth: FRAME,
  },
  details: {
    marginHorizontal: MARGIN,
    borderWidth: FRAME,
    borderTopWidth: 0,
  },
});
