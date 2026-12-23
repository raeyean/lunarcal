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
import { Fonts, Typography } from '../constants/typography';
import { Spacing } from '../constants/spacing';
import { Radius } from '../constants/radius';
import { Duration } from '../constants/motion';
import { useMotion } from '../hooks/useMotion';
import { IconButton } from './IconButton';
import { PerforatedEdge } from './PerforatedEdge';
import { RiseIn } from './RiseIn';

/** Height of the band without its torn edge. */
export const BAND_HEIGHT = 52;

interface Step {
  onPress: () => void;
  label: string;
}

interface AlmanacBandProps {
  title: string;
  /** Small text either side of the title, e.g. 丙午年 and 2026. */
  left?: string;
  right?: string;
  /** ‹ and › buttons. Pages that can be stepped can also be swiped, so these turn on the swipe hint. */
  prev?: Step;
  next?: Step;
  /** Button at the right end, for pages without steps. */
  action?: React.ReactNode;
  /** Play the title rise on mount. False for off-screen swipe panels. */
  animate?: boolean;
}

/** Red page header with a torn lower edge, shared by all four tabs. */
export function AlmanacBand({ title, left, right, prev, next, action, animate = true }: AlmanacBandProps) {
  const { colors } = useTheme();
  const text = { color: colors.onBand };

  return (
    <View>
      <View style={[styles.band, { backgroundColor: colors.band }]}>
        {prev ? <StepButton glyph="‹" step={prev} /> : <View style={styles.side} />}
        <View style={styles.titles}>
          {left ? <Text style={[styles.sideText, styles.leftText, text]}>{left}</Text> : null}
          {/* Rises on mount when `animate`, and during the slide when a swipe
              commit starts toward this panel (#21, #29). */}
          <RiseIn key={title} duration={Duration.panelRise} animate={animate}>
            <Text style={[styles.title, text]} accessibilityRole="header" numberOfLines={1}>{title}</Text>
          </RiseIn>
          {right ? <Text style={[styles.sideText, styles.rightText, text]}>{right}</Text> : null}
        </View>
        {next ? <StepButton glyph="›" step={next} /> : <View style={styles.side}>{action}</View>}
      </View>
      <PerforatedEdge color={colors.band} />
      {prev && next && animate ? <SwipeHint /> : null}
    </View>
  );
}

function StepButton({ glyph, step }: { glyph: string; step: Step }) {
  const { colors } = useTheme();
  return (
    <IconButton onPress={step.onPress} accessibilityLabel={step.label} variant="ghost">
      <Text style={[styles.arrow, { color: colors.onBand }]}>{glyph}</Text>
    </IconButton>
  );
}

const SWIPE_HINT_KEY = 'calendarSwipeHintShown';
/** Swipe-hint chip timings (ms): fade in, hold, fade out. */
const HINT_FADE_IN = 400;
const HINT_HOLD = 2500;
const HINT_FADE_OUT = 350;

/** Shown once per install, on the first page that can be swiped. */
function SwipeHint() {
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
    <View pointerEvents="none" style={styles.hintWrap}>
      <Animated.View style={[styles.hintChip, { backgroundColor: colors.chip }, style]}>
        <Text style={[Typography.badgeText, { color: colors.subtleText }]}>← 左右滑動切換 →</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    minHeight: BAND_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
  },
  side: {
    minWidth: 44,
    alignItems: 'center',
  },
  titles: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...Typography.screenHeader,
  },
  sideText: {
    ...Typography.sectionTitle,
    position: 'absolute',
  },
  leftText: { left: 0 },
  rightText: { right: 0 },
  arrow: {
    fontFamily: Fonts.bold,
    fontSize: 24,
    lineHeight: 32,
    marginTop: -6, // the glyph sits low in its line
  },
  hintWrap: {
    position: 'absolute',
    top: BAND_HEIGHT + Spacing.md,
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
