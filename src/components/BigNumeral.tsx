import React from 'react';
import { View, Text } from 'react-native';
import { DigitBox, Fonts } from '../constants/typography';

interface BigNumeralProps {
  value: number;
  size: number;
  color: string;
}

/** Large day number, cropped to its digits so it lines up with what is around it. */
export function BigNumeral({ value, size, color }: BigNumeralProps) {
  return (
    <View style={{ height: size * DigitBox.height, overflow: 'hidden' }}>
      <Text
        allowFontScaling={false}
        style={{
          fontFamily: Fonts.bold,
          fontSize: size,
          letterSpacing: -size * 0.03,
          marginTop: -size * DigitBox.top,
          includeFontPadding: false,
          color,
        }}
      >
        {value}
      </Text>
    </View>
  );
}
