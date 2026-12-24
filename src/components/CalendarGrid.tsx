import React from 'react';
import { View, StyleSheet } from 'react-native';
import { CalendarCell } from './CalendarCell';
import { useTheme } from '../context/ThemeContext';
import { DayData } from '../utils/lunar';

interface CalendarGridProps {
  weeks: DayData[][];
  selectedDay: number;
  onSelectDay: (day: number) => void;
  year: number;
  month: number;
  /** Shared by every month, so 4, 5 and 6 week months all fill the same frame. */
  height: number;
}

export function CalendarGrid({
  weeks,
  selectedDay,
  onSelectDay,
  year,
  month,
  height,
}: CalendarGridProps) {
  const { colors } = useTheme();
  const today = new Date();
  const isTodayMonth =
    today.getFullYear() === year && today.getMonth() + 1 === month;
  const todayDay = isTodayMonth ? today.getDate() : 0;

  return (
    <View style={{ height }}>
      {weeks.map((week, weekIdx) => (
        <View
          key={weekIdx}
          style={[styles.week, weekIdx > 0 && { borderTopWidth: 1, borderTopColor: colors.ruleSoft }]}
        >
          {week.map((dayData, cellIdx) => {
            const { day } = dayData.solar;
            const inMonth = dayData.isCurrentMonth;
            return (
              <View
                key={cellIdx}
                style={[
                  styles.cell,
                  cellIdx > 0 && { borderLeftWidth: 1, borderLeftColor: colors.ruleSoft },
                  // Lift the selected cell so its burst isn't covered.
                  inMonth && day === selectedDay && styles.lifted,
                ]}
              >
                <CalendarCell
                  dayData={dayData}
                  isActive={inMonth && day === selectedDay}
                  isToday={inMonth && day === todayDay}
                  onSelectDay={onSelectDay}
                />
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  week: {
    flex: 1,
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
  },
  lifted: {
    zIndex: 1,
  },
});
