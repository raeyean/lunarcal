/**
 * Compass bearing, in degrees clockwise from north, of each direction name
 * `getDayData` returns (traditional since #51, e.g. 正東, 東北).
 */
export const DIR_ANGLES: Readonly<Record<string, number>> = {
  正北: 0, 北: 0, 東北: 45, 正東: 90, 東: 90,
  東南: 135, 正南: 180, 南: 180, 西南: 225,
  正西: 270, 西: 270, 西北: 315,
};
