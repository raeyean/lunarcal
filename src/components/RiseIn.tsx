import React, { useEffect } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Duration, Offset } from '../constants/motion';
import { useMotion } from '../hooks/useMotion';

/** Not 0: the first frame would be blank, which reads as a flash on a tab switch. */
const OPACITY_FROM = 0.4;

interface RiseInProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Rise duration in ms (ease-out). Defaults to the page entrance. */
  duration?: number;
  /** Starting translateY in px. Defaults to the page entrance. */
  offset?: number;
  /** Play on mount. False for off-screen swipe panels, which mount static. */
  animate?: boolean;
}

/**
 * Fades in and rises `offset` px to rest when it mounts. By default this is the
 * entrance of a page's content, below its band: the band itself stays still, so
 * switching tabs never blanks the screen. Remount it (new `key`) to replay.
 * Instant when the OS Reduce Motion setting is on.
 */
export function RiseIn({
  children,
  style,
  duration = Duration.tabIn,
  offset = Offset.tabY,
  animate = true,
}: RiseInProps) {
  const { timing } = useMotion();
  const progress = useSharedValue(animate ? 0 : 1);

  useEffect(() => {
    if (animate) progress.set(withTiming(1, timing(duration)));
    // Mount-only: `animate` also turns on when a swiped-in panel becomes the
    // centre, which must not replay the entrance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: OPACITY_FROM + (1 - OPACITY_FROM) * progress.get(),
    transform: [{ translateY: (1 - progress.get()) * offset }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}
