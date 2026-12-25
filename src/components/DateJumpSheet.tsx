import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  clampLunarDate,
  clampSolarDate,
  formatLunarDate,
  getLunarDayName,
  getLunarMonths,
  getLunarYearName,
  getSolarMonthDays,
  toLunarDate,
  toSolarDate,
  type CalendarDate,
} from '@lunarcal/shared';
import { useTheme } from '../context/ThemeContext';
import { Typography } from '../constants/typography';
import { Spacing } from '../constants/spacing';
import type { YearMonthDay } from '../utils/dateHelpers';
import { AnimatedSheet } from './AnimatedSheet';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { SegmentedControl } from './SegmentedControl';
import { Wheel, WHEEL_HEIGHT, WHEEL_ROW } from './Wheel';

type CalendarSystem = 'solar' | 'lunar';

const STORAGE_KEY = 'lunarcal_date_calendar';
const FIRST_YEAR = 1900;
const LAST_YEAR = 2100;
const CALENDARS: { value: CalendarSystem; label: string }[] = [
  { value: 'solar', label: '公曆' },
  { value: 'lunar', label: '農曆' },
];

interface DateJumpSheetProps {
  visible: boolean;
  /** The day the sheet opens on. */
  date: YearMonthDay;
  onClose: () => void;
  onJump: (date: YearMonthDay) => void;
}

/** Jumps 日 or 月 to any day, picked by solar or lunar date. */
export function DateJumpSheet({ visible, date, onClose, onJump }: DateJumpSheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [calendar, setCalendar] = useState<CalendarSystem>('solar');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => { if (saved === 'lunar') setCalendar(saved); })
      .catch(err => console.warn('Failed to load calendar choice:', err));
  }, []);

  const changeCalendar = (next: CalendarSystem) => {
    setCalendar(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(err =>
      console.warn('Failed to save calendar choice:', err),
    );
  };

  const goToday = () => {
    const now = new Date();
    onJump({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() });
  };

  return (
    <AnimatedSheet
      visible={visible}
      onClose={onClose}
      style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.lg }]}
      header={
        <View style={styles.header}>
          <Text style={[Typography.cardTitle, { color: colors.foreground }]} accessibilityRole="header">前往日期</Text>
          <IconButton onPress={goToday} accessibilityLabel="回到今天" variant="ghost">
            <Text style={[Typography.toggleActive, { color: colors.primary }]}>今天</Text>
          </IconButton>
        </View>
      }
    >
      <DatePicker initialDate={date} calendar={calendar} onChangeCalendar={changeCalendar} onSubmit={onJump} />
    </AnimatedSheet>
  );
}

interface Selection {
  /**
   * What the user picked, in the chosen calendar. The date used is the closest
   * one that exists, so scrolling past a short month or a year without 閏五月
   * doesn't lose 三十 or 閏五月.
   */
  picked: CalendarDate;
  firstYear: number;
  lastYear: number;
}

function startAt(solar: YearMonthDay, calendar: CalendarSystem): Selection {
  const picked = calendar === 'lunar' ? toLunarDate(solar) : solar;
  return {
    picked,
    // Swiping can go past the range, and early 1900 is still lunar 1899.
    firstYear: Math.min(FIRST_YEAR, picked.year),
    lastYear: Math.max(LAST_YEAR, picked.year),
  };
}

interface DatePickerProps {
  initialDate: YearMonthDay;
  calendar: CalendarSystem;
  onChangeCalendar: (calendar: CalendarSystem) => void;
  onSubmit: (date: YearMonthDay) => void;
}

/** Mounted each time the sheet opens, so it always starts at the day being viewed. */
function DatePicker({ initialDate, calendar, onChangeCalendar, onSubmit }: DatePickerProps) {
  const { colors } = useTheme();
  const [{ picked, firstYear, lastYear }, setSelection] = useState(() => startAt(initialDate, calendar));
  const lunar = calendar === 'lunar';

  const pick = (change: Partial<CalendarDate>) =>
    setSelection((s) => ({ ...s, picked: { ...s.picked, ...change } }));

  const shown = lunar ? clampLunarDate(picked) : clampSolarDate(picked);
  const solar = lunar ? toSolarDate(shown) : shown;
  const weekday = '日一二三四五六'[new Date(solar.year, solar.month - 1, solar.day).getDay()];
  const lunarMonths = lunar ? getLunarMonths(shown.year) : [];

  const months = lunar
    ? {
        count: lunarMonths.length,
        index: lunarMonths.findIndex((m) => m.month === shown.month),
        label: (i: number) => lunarMonths[i].label,
        onChange: (i: number) => pick({ month: lunarMonths[i].month }),
      }
    : {
        count: 12,
        index: shown.month - 1,
        label: (i: number) => `${i + 1}月`,
        onChange: (i: number) => pick({ month: i + 1 }),
      };

  const changeCalendar = (next: CalendarSystem) => {
    if (next === calendar) return;
    setSelection(startAt(solar, next));
    onChangeCalendar(next);
  };

  return (
    <>
      <SegmentedControl options={CALENDARS} selected={calendar} onSelect={changeCalendar} accessibilityLabel="曆法" />
      <View style={styles.wheels}>
        <View
          pointerEvents="none"
          style={[styles.band, { backgroundColor: colors.primaryLight, borderColor: colors.frame }]}
        />
        <Wheel
          flex={1.3}
          count={lastYear - firstYear + 1}
          index={shown.year - firstYear}
          label={(i) => (lunar ? `${firstYear + i}${getLunarYearName(firstYear + i)}` : `${firstYear + i}年`)}
          onChange={(i) => pick({ year: firstYear + i })}
          accessibilityLabel="年"
        />
        <Wheel {...months} accessibilityLabel="月" />
        <Wheel
          count={lunar ? lunarMonths[months.index].days : getSolarMonthDays(shown.year, shown.month)}
          index={shown.day - 1}
          label={(i) => (lunar ? getLunarDayName(i + 1) : `${i + 1}日`)}
          onChange={(i) => pick({ day: i + 1 })}
          accessibilityLabel="日"
        />
      </View>
      {/* The same day in the other calendar. */}
      <Text style={[Typography.toggleActive, styles.same, { color: colors.foreground }]}>
        {lunar ? `公曆 ${solar.year}年${solar.month}月${solar.day}日` : `農曆 ${formatLunarDate(toLunarDate(solar))}`}
        <Text style={[Typography.body, { color: colors.muted }]}>{`　星期${weekday}`}</Text>
      </Text>
      <Button label="前往" onPress={() => onSubmit(solar)} />
    </>
  );
}

const styles = StyleSheet.create({
  sheet: {
    paddingHorizontal: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  wheels: {
    flexDirection: 'row',
    height: WHEEL_HEIGHT,
    marginVertical: Spacing.lg,
  },
  band: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: (WHEEL_HEIGHT - WHEEL_ROW) / 2,
    height: WHEEL_ROW,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  same: {
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
});
