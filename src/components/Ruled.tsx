import React from 'react';
import { View, Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Typography } from '../constants/typography';
import { Press } from '../constants/motion';
import { PressableScale } from './PressableScale';

/** Outer border width of a ruled table. */
export const FRAME = 2;

interface BoxProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Framed table, like the printed almanac page. Fill it with `RuledRow`s. */
export function RuledTable({ children, style }: BoxProps) {
  const { colors } = useTheme();
  return <View style={[styles.table, { borderColor: colors.frame }, style]}>{children}</View>;
}

interface RuledRowProps extends BoxProps {
  /** The first row of a table has no line above it. */
  first?: boolean;
}

export function RuledRow({ children, first = false, style }: RuledRowProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, !first && { borderTopWidth: 1, borderTopColor: colors.rule }, style]}>
      {children}
    </View>
  );
}

interface RuledCellProps {
  label?: string;
  value?: string;
  /** Used instead of `label` and `value` for anything other than a caption over a value. */
  children?: React.ReactNode;
  /** The last cell of a row has no line to its right. */
  last?: boolean;
  /** Fixed width, for rows that scroll. Otherwise cells share the row equally. */
  width?: number;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function RuledCell({ label, value, children, last = false, width, onPress, accessibilityLabel, style }: RuledCellProps) {
  const { colors } = useTheme();
  const body = children ?? (
    <>
      <Text style={[Typography.subtitle, { color: colors.muted }]} numberOfLines={1}>{label}</Text>
      <Text
        style={[Typography.cellValue, { color: colors.foreground }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
      >
        {value}
      </Text>
    </>
  );
  const a11yLabel = accessibilityLabel ?? (label ? `${label} ${value}` : undefined);

  return (
    <View style={[width === undefined ? styles.cell : { width }, !last && { borderRightWidth: 1, borderRightColor: colors.rule }, style]}>
      {onPress ? (
        <PressableScale
          scaleTo={Press.card}
          onPress={onPress}
          style={styles.body}
          accessibilityRole="button"
          accessibilityLabel={a11yLabel}
        >
          {body}
        </PressableScale>
      ) : (
        <View style={styles.body} accessible={!!a11yLabel} accessibilityLabel={a11yLabel}>{body}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  table: {
    borderWidth: FRAME,
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
  },
  body: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 2,
  },
});
