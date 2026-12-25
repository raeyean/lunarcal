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
import { SIMPLE_HEADER_HEIGHT, SimpleHeader } from '../components/simple/SimpleHeader';
import { SimpleMonthDetails } from '../components/simple/SimpleMonthDetails';
import { SIMPLE_WEEK_HEADER_HEIGHT, SimpleMonthGrid } from '../components/simple/SimpleMonthGrid';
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

/** The same for 簡約. Its details are about this tall; the page scrolls if they need more. */
const SIMPLE_DETAILS_HEIGHT = 288;
const SIMPLE_CHROME = SIMPLE_HEADER_HEIGHT + SIMPLE_WEEK_HEADER_HEIGHT + SIMPLE_DETAILS_HEIGHT + TAB_BAR_HEIGHT;
const SIMPLE_MIN_GRID = 6 * 50;
const SIMPLE_MAX_GRID = 6 * 60;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

interface CalendarScreenProps {
  year: number;
  month: number;
  selectedDay: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDay: (day: number) => void;
  onGoToday: () => void;
  /** Opens the date sheet. */
  onPickDate: () => void;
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
  onPrevMonth, onNextMonth, onSelectDay, onGoToday, onPickDate,
}: CalendarScreenProps) {
  const { colors, style } = useTheme();
  const simple = style === 'simple';
  const [legendOpen, setLegendOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const available = height - insets.top - insets.bottom;
  const gridHeight = simple
    ? clamp(available - SIMPLE_CHROME, SIMPLE_MIN_GRID, SIMPLE_MAX_GRID)
    : clamp(available - CHROME, MIN_GRID, MAX_GRID);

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

  const now = new Date();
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
      title: getChineseMonthName(page.year, page.month),
      header: {
        onPressTitle: onPickDate,
        prev: { onPress: isCenter ? triggerPrev : noop, label: '上一月' },
        next: { onPress: isCenter ? triggerNext : noop, label: '下一月' },
        swipeHint: isCenter,
      },
      swipe: { x, commit, slot: slot + i - 1, width: screenWidth, active: isCenter },
    };
  });

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={simple ? styles.simpleContent : styles.content}
      alwaysBounceVertical={false}
    >
      <View style={styles.swipeArea}>
        <GestureDetector gesture={gesture}>
          <Animated.View style={[styles.panelRow, { width: screenWidth }]}>
            {panels.map(({ key, swipe, isCenter, ...p }) => (
              <SwipePanel key={key} {...swipe}>
                {simple ? <SimpleHeader title={p.title} {...p.header} /> : <AlmanacBand title={p.title} {...p.header} />}
                <RiseIn style={simple ? undefined : [styles.grid, { borderColor: colors.frame }]} animate={isCenter}>
                  {simple ? (
                    <SimpleMonthGrid
                      weeks={p.weeks}
                      selectedDay={p.day}
                      today={isToday(p.year, p.month, now.getDate()) ? now.getDate() : 0}
                      onSelectDay={p.onSelectDay}
                      height={gridHeight}
                    />
                  ) : (
                    <>
                      <WeekHeader />
                      <CalendarGrid
                        weeks={p.weeks}
                        selectedDay={p.day}
                        onSelectDay={p.onSelectDay}
                        year={p.year}
                        month={p.month}
                        height={gridHeight}
                      />
                    </>
                  )}
                </RiseIn>
              </SwipePanel>
            ))}
          </Animated.View>
        </GestureDetector>
      </View>
      {/* Slides with its month. Outside the gesture, so the events row can scroll sideways. */}
      <View style={[styles.swipeArea, styles.fill]}>
        <View style={[styles.panelRow, styles.fill, { width: screenWidth }]}>
          {panels.map(({ key, swipe, isCenter, ...p }) => (
            <SwipePanel key={key} {...swipe}>
              <RiseIn
                style={simple ? styles.fill : [styles.details, { borderColor: colors.frame }]}
                animate={isCenter}
              >
                <MonthDetails
                  year={p.year}
                  month={p.month}
                  day={p.day}
                  weeks={p.weeks}
                  onSelectDay={p.onSelectDay}
                  onGoToday={onGoToday}
                  eventsWidth={screenWidth - 2 * MARGIN - 2 * FRAME}
                  legendOpen={legendOpen}
                  onToggleLegend={() => setLegendOpen(open => !open)}
                />
              </RiseIn>
            </SwipePanel>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

interface MonthDetailsProps extends MonthPage {
  day: number;
  onSelectDay: (day: number) => void;
  onGoToday: () => void;
  eventsWidth: number;
  legendOpen: boolean;
  onToggleLegend: () => void;
}

/** The selected day and the month's events, below the grid. */
function MonthDetails({
  year, month, day, weeks, onSelectDay, onGoToday, eventsWidth, legendOpen, onToggleLegend,
}: MonthDetailsProps) {
  const { style } = useTheme();
  const dayData = useMemo(() => getDayData(year, month, day, month), [year, month, day]);
  const goToday = isToday(year, month, day) ? undefined : onGoToday;

  if (style === 'simple') {
    return (
      <SimpleMonthDetails
        dayData={dayData}
        weeks={weeks}
        legendOpen={legendOpen}
        onToggleLegend={onToggleLegend}
        onSelectDay={onSelectDay}
        onGoToday={goToday}
      />
    );
  }
  return (
    <>
      <DaySummary dayData={dayData} onGoToday={goToday} />
      <RuledRow>
        <MonthEvents weeks={weeks} width={eventsWidth} onSelectDay={onSelectDay} />
      </RuledRow>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: Spacing.lg,
  },
  simpleContent: {
    flexGrow: 1,
  },
  fill: {
    flexGrow: 1,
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
