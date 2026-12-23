import React from 'react';
import { Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Typography } from '../constants/typography';
import { PressableScale } from './PressableScale';

interface TodayStampProps {
  onPress: () => void;
  /** Stack the two characters, for narrow gaps. */
  vertical?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** 今天 button, shown when another day is open. */
export function TodayStamp({ onPress, vertical = false, style }: TodayStampProps) {
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      style={[styles.stamp, vertical && styles.vertical, { backgroundColor: colors.stamp }, style]}
      accessibilityRole="button"
      accessibilityLabel="回到今天"
      hitSlop={10}
    >
      <Text maxFontSizeMultiplier={1.15} style={[Typography.bodyMedium, { color: colors.onStamp }]}>
        {vertical ? '今\n天' : '今天'}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  stamp: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignItems: 'center',
  },
  vertical: {
    paddingHorizontal: 5,
    paddingVertical: 4,
  },
});
