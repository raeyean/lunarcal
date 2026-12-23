import React from 'react';
import { View, Text, StyleSheet, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

interface VerticalTextProps {
  text: string;
  textStyle: StyleProp<TextStyle>;
  style?: StyleProp<ViewStyle>;
}

/** One column of text read top to bottom. React Native has no vertical writing mode, so each character is its own line. */
export function VerticalText({ text, textStyle, style }: VerticalTextProps) {
  return (
    <View style={[styles.column, style]} accessible accessibilityLabel={text}>
      {[...text].map((char, i) => (
        <Text key={i} maxFontSizeMultiplier={1.15} style={textStyle}>{char}</Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  column: {
    alignItems: 'center',
  },
});
