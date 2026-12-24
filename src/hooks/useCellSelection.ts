import { useCallback, useEffect, useRef, useState } from 'react';
import { Easing, Keyframe, ReduceMotion } from 'react-native-reanimated';
import { Duration, Offset } from '../constants/motion';
import { useMotion } from './useMotion';

/**
 * Selection pop: scale 0.55 -> 1 with the prototype's overshoot curve
 * (cubic-bezier(.34,1.56,.64,1)) plus a quick opacity fade-in.
 */
const popEntering = new Keyframe({
  0: { opacity: 0, transform: [{ scale: Offset.cellPopScaleFrom }] },
  30: { opacity: 1 },
  100: {
    opacity: 1,
    transform: [{ scale: 1 }],
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  },
})
  .duration(Duration.cellPop)
  .reduceMotion(ReduceMotion.System);

/** Selection effects of a calendar day: the pop, and a burst on special days. */
export function useCellSelection(isActive: boolean, special: boolean, onSelect: () => void) {
  const { reduced } = useMotion();
  // Set on press, so only a selection by the user can trigger the burst.
  const pressedByUser = useRef(false);
  const [bursting, setBursting] = useState(false);
  // Selected from the start (a month step or a jump): show it as is. The pop is
  // for cells the user selects.
  const [preselected, setPreselected] = useState(isActive);

  const press = useCallback(() => {
    pressedByUser.current = true;
    onSelect();
  }, [onSelect]);
  const endBurst = useCallback(() => setBursting(false), []);

  useEffect(() => {
    if (isActive) {
      if (pressedByUser.current && special && !reduced) setBursting(true);
    } else {
      pressedByUser.current = false;
      setBursting(false);
      setPreselected(false);
    }
  }, [isActive, special, reduced]);

  return { press, bursting, endBurst, entering: preselected ? undefined : popEntering };
}
