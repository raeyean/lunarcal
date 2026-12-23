import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Fonts, Typography } from '../constants/typography';
import type { BaziPillar } from '@lunarcal/shared';
import { RuledCell } from './Ruled';

interface Props {
  label: '年柱' | '月柱' | '日柱' | '時柱';
  pillar: BaziPillar | null;     // null when time unknown
  emphasize?: boolean;            // day pillar
  unknown?: boolean;              // time + hasTime=false
  last?: boolean;
}

export function BaziPillarCell({ label, pillar, emphasize, unknown, last }: Props) {
  const { colors } = useTheme();

  if (unknown || !pillar) {
    return (
      <RuledCell accessibilityLabel={`${label} 時辰未知`} last={last}>
        <Text style={[Typography.subtitle, { color: colors.muted }]}>{label}</Text>
        <Text style={[Typography.subtitle, styles.unknown, { color: colors.muted }]}>時辰未知</Text>
      </RuledCell>
    );
  }

  return (
    <RuledCell
      accessibilityLabel={`${label} ${pillar.ganZhi}`}
      last={last}
      style={emphasize && { backgroundColor: colors.primaryLight }}
    >
      <Text style={[Typography.subtitle, { color: emphasize ? colors.primary : colors.muted }]}>
        {emphasize ? '日主' : label}
      </Text>
      <Text style={[styles.char, { color: colors.primary }]}>{pillar.gan}</Text>
      <Text style={[styles.char, { color: colors.foreground }]}>{pillar.zhi}</Text>
      <Text style={[Typography.subtitle, styles.nayin, { color: colors.muted }]} numberOfLines={1}>
        {pillar.naYin}
      </Text>
    </RuledCell>
  );
}

const styles = StyleSheet.create({
  char: {
    fontFamily: Fonts.black,
    fontSize: 28,
    lineHeight: 38,
  },
  nayin: { marginTop: 4 },
  unknown: { marginTop: 24, marginBottom: 24 },
});
