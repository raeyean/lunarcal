import React from 'react';
import { StyleSheet, Text, View, type TextStyle } from 'react-native';
import { Spacing } from '../constants/spacing';
import { Chevron } from './Chevron';
import { PressableScale } from './PressableScale';

interface HeaderTitleProps {
  title: string;
  color: string;
  style: TextStyle;
  /** Opens the date sheet. Titles without it are plain text. */
  onPress?: () => void;
}

/** Page title of either style. The arrow hangs outside the text, so the title stays centred. */
export function HeaderTitle({ title, color, style, onPress }: HeaderTitleProps) {
  const text = (
    <Text style={[style, { color }]} accessibilityRole={onPress ? undefined : 'header'} numberOfLines={1}>{title}</Text>
  );
  if (!onPress) return text;
  return (
    <PressableScale
      onPress={onPress}
      style={styles.button}
      accessibilityRole="button"
      accessibilityLabel={`${title}，前往日期`}
    >
      <View>
        {text}
        <View style={styles.arrow}>
          <Chevron size={13} color={color} />
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    justifyContent: 'center',
  },
  arrow: {
    position: 'absolute',
    left: '100%',
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    marginLeft: Spacing.xxs,
  },
});
