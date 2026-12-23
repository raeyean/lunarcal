import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Fonts } from '../constants/typography';

/** Seal side length. */
export const SEAL_SIZE = 46;

/** Square 宜 / 忌 stamp. */
export function Seal({ kind }: { kind: 'yi' | 'ji' }) {
  const { colors } = useTheme();
  const yi = kind === 'yi';
  return (
    <View style={[styles.seal, { backgroundColor: yi ? colors.stamp : colors.jiStamp }]}>
      <Text allowFontScaling={false} style={[styles.glyph, { color: yi ? colors.onStamp : colors.onJiStamp }]}>
        {yi ? '宜' : '忌'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  seal: {
    width: SEAL_SIZE,
    height: SEAL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: {
    fontFamily: Fonts.black,
    fontSize: 31,
    lineHeight: 44,
    includeFontPadding: false,
  },
});
