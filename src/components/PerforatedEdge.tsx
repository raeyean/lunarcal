import React from 'react';
import { useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const PITCH = 16;
const RADIUS = 4;

/** Torn-off edge under the page band: a row of half circles across the screen. */
export function PerforatedEdge({ color }: { color: string }) {
  const { width } = useWindowDimensions();
  let d = '';
  for (let x = PITCH / 2; x < width + RADIUS; x += PITCH) {
    d += `M${x - RADIUS} 0a${RADIUS} ${RADIUS} 0 0 0 ${RADIUS * 2} 0z`;
  }
  return (
    <Svg width={width} height={RADIUS * 2}>
      <Path d={d} fill={color} />
    </Svg>
  );
}
