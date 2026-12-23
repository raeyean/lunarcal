import React from 'react';
import { Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Typography } from '../constants/typography';
import { Spacing } from '../constants/spacing';
import { Radius } from '../constants/radius';
import { Press } from '../constants/motion';
import { PressableScale } from './PressableScale';

interface ButtonProps {
  label: string;
  onPress: () => void;
  /** `outline` for the secondary choice, e.g. 取消. */
  variant?: 'filled' | 'outline';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Text button in the almanac style. */
export function Button({ label, onPress, variant = 'filled', disabled = false, style }: ButtonProps) {
  const { colors } = useTheme();
  const filled = variant === 'filled';
  return (
    <PressableScale
      scaleTo={Press.card}
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        { borderColor: filled ? colors.stamp : colors.frame },
        filled && { backgroundColor: colors.stamp },
        disabled && styles.disabled,
        style,
      ]}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
    >
      <Text style={[Typography.toggleActive, { color: filled ? colors.onStamp : colors.foreground }]}>{label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: Radius.sm,
  },
  disabled: {
    opacity: 0.45,
  },
});
