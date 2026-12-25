import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { SimpleFonts } from '../../constants/typography';
import { Radius } from '../../constants/radius';
import { Spacing } from '../../constants/spacing';
import { HeaderTitle } from '../HeaderTitle';
import { IconButton } from '../IconButton';
import { PressableScale } from '../PressableScale';
import { SwipeHint } from '../SwipeHint';

export const SIMPLE_HEADER_HEIGHT = 60;

interface Step {
  onPress: () => void;
  label: string;
}

interface SimpleHeaderProps {
  title: string;
  /** Opens the date sheet. */
  onPressTitle: () => void;
  prev: Step;
  next: Step;
  /** Show the one-time swipe hint. Only for the centre panel. */
  swipeHint: boolean;
}

/** Page header of the 簡約 style. */
export function SimpleHeader({ title, onPressTitle, prev, next, swipeHint }: SimpleHeaderProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <IconButton onPress={prev.onPress} accessibilityLabel={prev.label} variant="ghost">
        <Text style={[styles.arrow, { color: colors.foreground }]}>‹</Text>
      </IconButton>
      <HeaderTitle title={title} color={colors.foreground} style={styles.title} onPress={onPressTitle} />
      <IconButton onPress={next.onPress} accessibilityLabel={next.label} variant="ghost">
        <Text style={[styles.arrow, { color: colors.foreground }]}>›</Text>
      </IconButton>
      {swipeHint ? <SwipeHint top={SIMPLE_HEADER_HEIGHT - Spacing.md} /> : null}
    </View>
  );
}

/** 今天 button of the 簡約 style, shown when another day is open. */
export function SimpleToday({ onPress }: { onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      style={[styles.today, { backgroundColor: colors.stamp }]}
      accessibilityRole="button"
      accessibilityLabel="回到今天"
      hitSlop={10}
    >
      <Text maxFontSizeMultiplier={1.15} style={[styles.todayText, { color: colors.onStamp }]}>今天</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: SIMPLE_HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
  },
  title: {
    fontFamily: SimpleFonts.black,
    fontSize: 20,
    lineHeight: 28,
    letterSpacing: -0.5,
  },
  arrow: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '300',
  },
  today: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.pill,
  },
  todayText: {
    fontFamily: SimpleFonts.bold,
    fontSize: 13,
    lineHeight: 18,
  },
});
