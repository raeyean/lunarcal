import React from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Spacing } from '../constants/spacing';

/** Approximate tooth width; the exact width fits a whole number of teeth. */
const TOOTH = 8;
const DEPTH = 4;

/** Torn-off edge under the page band: a row of fine teeth across the screen. */
export function PerforatedEdge({ color }: { color: string }) {
  const { width } = useWindowDimensions();
  const teeth = Math.round(width / TOOTH);
  const half = width / teeth / 2;
  return (
    <Svg width={width} height={DEPTH} style={styles.edge}>
      <Path d={`M0 0${`l${half} ${DEPTH}l${half} ${-DEPTH}`.repeat(teeth)}z`} fill={color} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  edge: { marginBottom: Spacing.xs },
});
