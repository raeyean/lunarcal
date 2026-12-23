/** Near-square corners, like a printed almanac page. */
export const Radius = {
  sm: 2,
  md: 2,
  lg: 2,
  xl: 4,
  pill: 999,
} as const;

export type RadiusKey = keyof typeof Radius;
