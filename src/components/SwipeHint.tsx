import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';
import { Typography } from '../constants/typography';
import { Spacing } from '../constants/spacing';
import { Radius } from '../constants/radius';
import { useMotion } from '../hooks/useMotion';

const SWIPE_HINT_KEY = 'calendarSwipeHintShown';
/** Swipe-hint chip timings (ms): fade in, hold, fade out. */
const HINT_FADE_IN = 400;
const HINT_HOLD = 2500;
const HINT_FADE_OUT = 350;

/** Shown once per install, on the first page that can be swiped. */
export function SwipeHint({ top }: { top: number }) {
  const { colors } = useTheme();
  const { reduced, timing } = useMotion();
  const [visible, setVisible] = useState(false);
  const opacity = useSharedValue(0);

  useEffect(() => {
    // The hint is decorative: skip it entirely under reduced motion.
    if (reduced) return;
    let cancelled = false;
    (async () => {
      try {
        const seen = await AsyncStorage.getItem(SWIPE_HINT_KEY);
        if (seen || cancelled) return;
        setVisible(true);
        opacity.set(withSequence(
          withTiming(1, timing(HINT_FADE_IN)),
          withDelay(
            HINT_HOLD,
            withTiming(0, timing(HINT_FADE_OUT), (finished?: boolean) => {
              'worklet';
              if (finished) scheduleOnRN(setVisible, false);
            }),
          ),
        ));
        await AsyncStorage.setItem(SWIPE_HINT_KEY, '1');
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
      cancelAnimation(opacity);
    };
  }, [reduced, opacity, timing]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  if (!visible || reduced) return null;

  return (
    <View pointerEvents="none" style={[styles.hintWrap, { top }]}>
      <Animated.View style={[styles.hintChip, { backgroundColor: colors.chip }, style]}>
        <Text style={[Typography.badgeText, { color: colors.subtleText }]}>← 左右滑動切換 →</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  hintWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1,
  },
  hintChip: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
  },
});
