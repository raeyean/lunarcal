import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import type { DayData } from '../utils/lunar';
import { RuledCell } from './Ruled';

/** Most cells that fit across the frame. With more, the next one peeks in to show that the row scrolls. */
const MAX_CELLS = 4;
const PEEK_CELLS = 3.6;
export const MONTH_EVENTS_HEIGHT = 58;

interface MonthEventsProps {
  weeks: DayData[][];
  /** Width inside the frame. */
  width: number;
  onSelectDay: (day: number) => void;
}

/** 節氣, festivals and 神誕 of the month, in date order. Tapping one selects its day. */
export function MonthEvents({ weeks, width, onSelectDay }: MonthEventsProps) {
  const { fontScale } = useWindowDimensions();
  const events = useMemo(
    () =>
      weeks
        .flat()
        .filter(d => d.isCurrentMonth)
        .flatMap(d =>
          [...new Set([d.jieqi, d.festivalShort, d.deity?.deity])]
            .filter((name): name is string => !!name)
            .map(name => ({ name, day: d.solar.day, month: d.solar.month })),
        ),
    [weeks],
  );
  // Every month has two 節氣, so the row is never empty.
  const cellWidth = width / (events.length > MAX_CELLS ? PEEK_CELLS : events.length);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ height: MONTH_EVENTS_HEIGHT * Math.min(Math.max(fontScale, 1), 1.3) }}
      contentContainerStyle={styles.row}
    >
      {events.map(({ name, day, month }, i) => (
        <RuledCell
          key={`${day}-${name}`}
          label={name}
          value={`${day}日`}
          last={i === events.length - 1}
          onPress={() => onSelectDay(day)}
          accessibilityLabel={`${month}月${day}日 ${name}`}
          width={cellWidth}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
});
