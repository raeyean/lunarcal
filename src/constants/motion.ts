import { Easing } from 'react-native-reanimated';

/**
 * Motion tokens from the approved prototype. Spec and rationale: issue #18
 * (raeyean/lunarcal). All motion code should read from here, not hard-code values.
 * Prefer `useMotion()` (src/hooks/useMotion.ts) so reduced motion is respected.
 */

/** Durations in ms. See #18 token table. */
export const Duration = {
  /** Tab content fade + translateY 8 -> 0 (ease-out). */
  tabIn: 320,
  /** Month/day commit slide, translateX +-64 -> 0 (spring). */
  swipeCommit: 420,
  /** Calendar cell selection pop, scale 0.55 -> 1 (spring). */
  cellPop: 380,
  /** Special-day burst (ease-out). */
  burst: 620,
  /** Bottom panel / meta rise, translateY 10 -> 0 (ease-out); range is 300-340. */
  panelRise: 320,
  /** Fade of one row in a sheet's list. */
  listItem: 220,
  /** Sheet close (ease-in). */
  sheetClose: 260,
  /** Scrim fade in. */
  scrimIn: 280,
  /** Scrim fade out. */
  scrimOut: 240,
  /** Moon phase change (ease-out). */
  moonPhase: 700,
} as const;

/** Stagger timings in ms for list items (#18). Delay = base + index * step. */
export const Stagger = {
  /** Initial delay before the first item. */
  base: 80,
  /** Added delay per item. */
  list: 45,
  /** Items after this many appear together, so long lists aren't slow to read. */
  maxItems: 5,
} as const;

/** Special-day burst geometry (#18). Duration is `Duration.burst`. */
export const Burst = {
  dots: 8,
  radiusFrom: 8,
  radiusTo: 34,
} as const;

/** Sheet gesture values (#18). */
export const Sheet = {
  /** Handle drag distance in px at or beyond which the sheet dismisses. */
  dismissDistance: 90,
} as const;

/**
 * Press-feedback scales (#28). `control` for icon buttons, chips, pills and
 * tabs; `card` for wide rows and cards. `ms` is the press-in/out duration.
 * Consumed by PressableScale.
 * `cellDelay` keeps table cells from lighting up when a swipe starts on them; a
 * quick tap still shows.
 */
export const Press = { control: 0.93, card: 0.98, ms: 140, cellDelay: 80 } as const;

/** Offsets used by enter/commit motions (#18). */
export const Offset = {
  tabY: 8,
  panelY: 10,
  swipeX: 64,
  cellPopScaleFrom: 0.55,
} as const;

/** Ease-out, cubic-bezier(.22, 1, .36, 1). */
export const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);

/** Ease-in, cubic-bezier(.4, 0, 1, 1). Used for sheet close. */
export const EASE_IN = Easing.bezier(0.4, 0, 1, 1);

/**
 * `withSpring` config for sheets and swipe snap-back. Almost critically damped:
 * these move whole pages, where a bounce in proportion to the distance is far
 * too large (the prototype's spring threw a tall sheet about 97pt too high).
 */
export const SPRING = {
  damping: 30,
  stiffness: 240,
  mass: 1,
} as const;
