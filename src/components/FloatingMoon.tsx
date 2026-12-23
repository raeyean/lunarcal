import React, { useEffect } from 'react';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useMotion } from '../hooks/useMotion';

const MOON_FLOAT_PX = 3;
const MOON_FLOAT_HALF_CYCLE = 2100;

/** Gentle vertical float for the hero moon; static when reduced or not animating. */
export function FloatingMoon({ animate, children }: { animate: boolean; children: React.ReactNode }) {
  const { reduced } = useMotion();
  const y = useSharedValue(0);

  useEffect(() => {
    if (!animate || reduced) {
      cancelAnimation(y);
      y.set(0);
      return;
    }
    // Ease out of rest instead of jumping: `animate` turns on when a swiped-in
    // panel becomes the centre, in full view (#29).
    y.set(withSequence(
      withTiming(-MOON_FLOAT_PX, {
        duration: MOON_FLOAT_HALF_CYCLE / 2,
        easing: Easing.out(Easing.sin),
      }),
      withRepeat(
        withTiming(MOON_FLOAT_PX, {
          duration: MOON_FLOAT_HALF_CYCLE,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true,
      ),
    ));
    return () => cancelAnimation(y);
  }, [animate, reduced, y]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}
