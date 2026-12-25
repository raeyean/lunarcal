import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, ScrollView, StyleSheet, type ScrollViewInstance } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { type SharedValue } from 'react-native-reanimated';
import { AlmanacBand } from '../components/AlmanacBand';
import { AlmanacDay } from '../components/AlmanacDay';
import { ApiDemoCard } from '../components/ApiDemoCard';
import { RiseIn } from '../components/RiseIn';
import { SwipePanel } from '../components/SwipePanel';
import { SimpleDay } from '../components/simple/SimpleDay';
import { SimpleHeader } from '../components/simple/SimpleHeader';
import { useTheme } from '../context/ThemeContext';
import { getDayData } from '../utils/lunar';
import { useSwipeGesture } from '../hooks/useSwipeGesture';
import type { SwipeCommit } from '../hooks/usePanelEntrance';
import { getPrevDay, getNextDay, type YearMonthDay } from '../utils/dateHelpers';
import { Spacing } from '../constants/spacing';

interface DailyDetailScreenProps {
  year: number;
  month: number;
  day: number;
  onPrevDay: () => void;
  onNextDay: () => void;
  onGoToday: () => void;
  /** Opens the date sheet. */
  onPickDate: () => void;
}

const noop = () => {};
const MONTHS = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
const DIGITS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const WEEKDAYS = ['日', ...DIGITS.slice(1, 7)];
const MS_PER_DAY = 86_400_000;

/** 十二月二十三日 星期三 */
function getChineseDayTitle(month: number, day: number, weekDay: number) {
  const tens = Math.floor(day / 10);
  const dayCn = `${tens > 1 ? DIGITS[tens] : ''}${tens > 0 ? '十' : ''}${DIGITS[day % 10]}`;
  return `${MONTHS[month - 1]}${dayCn}日 星期${WEEKDAYS[weekDay]}`;
}

function utcDay({ year, month, day }: YearMonthDay) {
  return Date.UTC(year, month - 1, day) / MS_PER_DAY;
}

/**
 * Prev / current / next day panels. The screen is not remounted on a day step
 * (#29): panels are keyed by date and placed by a slot (days from the date the
 * screen mounted with), so the incoming panel stays mounted across the swap.
 */
export function DailyDetailScreen({
  year, month, day,
  onPrevDay, onNextDay, onGoToday, onPickDate,
}: DailyDetailScreenProps) {
  const { colors } = useTheme();
  const [anchor] = useState(() => utcDay({ year, month, day }));
  const slot = Math.round(utcDay({ year, month, day }) - anchor);
  const { gesture, x, commit, triggerPrev, triggerNext, screenWidth } = useSwipeGesture({
    onSwipeLeft: onNextDay,
    onSwipeRight: onPrevDay,
    slot,
  });

  const prev = getPrevDay(year, month, day);
  const next = getNextDay(year, month, day);
  const centerPhase = useMemo(() => getDayData(year, month, day).phase, [year, month, day]);

  const panel = (date: YearMonthDay, panelSlot: number) => {
    const isCenter = panelSlot === slot;
    return (
      <DayPanel
        key={`${date.year}-${date.month}-${date.day}`}
        date={date}
        slot={panelSlot}
        isCenter={isCenter}
        x={x}
        commit={commit}
        width={screenWidth}
        heldMoonPhase={isCenter ? undefined : centerPhase}
        onPrev={isCenter ? triggerPrev : noop}
        onNext={isCenter ? triggerNext : noop}
        onGoToday={onGoToday}
        onPickDate={onPickDate}
      />
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.panelRow, { width: screenWidth }]}>
          {panel(prev, slot - 1)}
          {panel({ year, month, day }, slot)}
          {panel(next, slot + 1)}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

interface DayPanelProps {
  date: YearMonthDay;
  slot: number;
  isCenter: boolean;
  x: SharedValue<number>;
  commit: SharedValue<SwipeCommit>;
  width: number;
  heldMoonPhase?: number;
  onPrev: () => void;
  onNext: () => void;
  onGoToday: () => void;
  onPickDate: () => void;
}

function DayPanel({
  date, slot, isCenter, x, commit, width, heldMoonPhase,
  onPrev, onNext, onGoToday, onPickDate,
}: DayPanelProps) {
  const { year: y, month: m, day: d } = date;
  const dayData = useMemo(() => getDayData(y, m, d), [y, m, d]);
  const now = new Date();
  const isToday = utcDay(date) === utcDay({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() });
  const scrollRef = useRef<ScrollViewInstance>(null);

  // Off-screen panels sit at the top, as they did when the screen remounted
  // per day, so a swipe back shows the hero and its entrance.
  useEffect(() => {
    if (!isCenter) scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [isCenter]);

  const { style } = useTheme();
  const header = {
    onPressTitle: onPickDate,
    prev: { onPress: onPrev, label: '前一日' },
    next: { onPress: onNext, label: '後一日' },
    swipeHint: isCenter,
  };
  const page = {
    day: dayData,
    onGoToday: isToday ? undefined : onGoToday,
    animate: isCenter,
    heldMoonPhase,
  };

  return (
    <SwipePanel x={x} commit={commit} slot={slot} width={width} active={isCenter}>
      {style === 'simple' ? (
        <SimpleHeader title={getChineseDayTitle(m, d, dayData.solar.weekDay)} {...header} />
      ) : (
        <AlmanacBand title={MONTHS[m - 1]} left={`${dayData.ganzhi.year}年`} right={String(y)} {...header} />
      )}
      <RiseIn style={styles.scrollView} animate={isCenter}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          alwaysBounceVertical={false}
        >
          {style === 'simple' ? <SimpleDay {...page} /> : <AlmanacDay {...page} />}
          {__DEV__ && isCenter && (
            <ApiDemoCard
              year={y}
              month={m}
              day={d}
              lunarMonth={dayData.lunar.monthNum}
              lunarDay={dayData.lunar.dayNum}
            />
          )}
        </ScrollView>
      </RiseIn>
    </SwipePanel>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  panelRow: {
    flex: 1,
    flexDirection: 'row',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingBottom: Spacing.lg,
  },
});
