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
import { RiseIn } from '../components/RiseIn';
import { FRAME, RuledRow } from '../components/Ruled';
import { SwipePanel } from '../components/SwipePanel';
import { WEEK_HEADER_HEIGHT, WeekHeader } from '../components/WeekHeader';
import { useTheme } from '../context/ThemeContext';
import { getMonthDays, getChineseMonthName, getDayData, type DayData } from '../utils/lunar';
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
  onGoToday: () => void;
}

const noop = () => {};

interface MonthPage {
  year: number;
  month: number;
  weeks: DayData[][];
}

function monthPage({ year, month }: { year: number; month: number }): MonthPage {
  return { year, month, weeks: getMonthDays(year, month) };
}

function isToday(year: number, month: number, day: number) {
  const now = new Date();
  return year === now.getFullYear() && month === now.getMonth() + 1 && day === now.getDate();
}

export function CalendarScreen({
  year, month, selectedDay,
  onPrevMonth, onNextMonth, onSelectDay, onGoToday,
}: CalendarScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const gridHeight = Math.min(Math.max(height - insets.top - insets.bottom - CHROME, MIN_GRID), MAX_GRID);

  // Panels are placed by slot: months from the month the screen mounted with.
  // The screen isn't remounted on a month step (#29).
  const [anchor] = useState(() => year * 12 + month);
  const slot = year * 12 + month - anchor;
  const { gesture, x, commit, triggerPrev, triggerNext, screenWidth } = useSwipeGesture({
    onSwipeLeft: onNextMonth,
    onSwipeRight: onPrevMonth,
    slot,
  });

  const pages = useMemo(
    () => [getPrevMonth(year, month), { year, month }, getNextMonth(year, month)].map(monthPage),
    [year, month],
  );

  // Neighbours preselect day 1, which is where a month step lands, so nothing
  // changes after the swap.
  const panels = pages.map((page, i) => {
    const isCenter = i === 1;
    return {
      ...page,
      key: `${page.year}-${page.month}`,
      isCenter,
      day: isCenter ? selectedDay : 1,
      onSelectDay: isCenter ? onSelectDay : noop,
      swipe: { x, commit, slot: slot + i - 1, width: screenWidth, active: isCenter },
    };
  });

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      alwaysBounceVertical={false}
    >
      <View style={styles.swipeArea}>
        <GestureDetector gesture={gesture}>
          <Animated.View style={[styles.panelRow, { width: screenWidth }]}>
            {panels.map(({ key, swipe, isCenter, ...p }) => (
              <SwipePanel key={key} {...swipe}>
                <AlmanacBand
                  title={getChineseMonthName(p.year, p.month)}
                  prev={{ onPress: isCenter ? triggerPrev : noop, label: '上一月' }}
                  next={{ onPress: isCenter ? triggerNext : noop, label: '下一月' }}
                  swipeHint={isCenter}
                />
                <RiseIn style={[styles.grid, { borderColor: colors.frame }]} animate={isCenter}>
                  <WeekHeader />
                  <CalendarGrid
                    weeks={p.weeks}
                    selectedDay={p.day}
                    onSelectDay={p.onSelectDay}
                    year={p.year}
                    month={p.month}
                    height={gridHeight}
                  />
                </RiseIn>
              </SwipePanel>
            ))}
          </Animated.View>
        </GestureDetector>
      </View>
      {/* Continues each month's frame and slides with it. Outside the gesture, so
          the events row can scroll sideways. */}
      <View style={styles.swipeArea}>
        <View style={[styles.panelRow, { width: screenWidth }]}>
          {panels.map(({ key, swipe, isCenter, ...p }) => (
            <SwipePanel key={key} {...swipe}>
              <RiseIn style={[styles.details, { borderColor: colors.frame }]} animate={isCenter}>
                <SelectedDay year={p.year} month={p.month} day={p.day} onGoToday={onGoToday} />
                <RuledRow>
                  <MonthEvents
                    weeks={p.weeks}
                    width={screenWidth - 2 * MARGIN - 2 * FRAME}
                    onSelectDay={p.onSelectDay}
                  />
                </RuledRow>
              </RiseIn>
            </SwipePanel>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

function SelectedDay({ year, month, day, onGoToday }: {
  year: number;
  month: number;
  day: number;
  onGoToday: () => void;
}) {
  const dayData = useMemo(() => getDayData(year, month, day, month), [year, month, day]);
  return <DaySummary dayData={dayData} onGoToday={isToday(year, month, day) ? undefined : onGoToday} />;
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
