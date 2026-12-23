import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Typography } from '../constants/typography';

export const WEEK_HEADER_HEIGHT = 32;

const DAYS = ['日', '一', '二', '三', '四', '五', '六'];

export function WeekHeader() {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.stamp }]} accessibilityRole="header">
      {DAYS.map(day => (
        <Text
          key={day}
          maxFontSizeMultiplier={1.15}
          style={[styles.dayText, { color: colors.onStamp }]}
          accessibilityLabel={`星期${day}`}
        >
          {day}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: WEEK_HEADER_HEIGHT,
  },
  dayText: {
    ...Typography.weekDay,
    flex: 1,
    textAlign: 'center',
  },
});
