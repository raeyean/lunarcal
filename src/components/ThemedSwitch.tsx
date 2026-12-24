import React from 'react';
import { Platform, Switch } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface ThemedSwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel: string;
}

const KNOB = '#ffffff';

// Android and web colour the "on" knob teal by default. iOS keeps its own knob.
const knobProps = Platform.select({
  android: { thumbColor: KNOB },
  web: { activeThumbColor: KNOB },
  default: {},
});

export function ThemedSwitch({ value, onValueChange, accessibilityLabel }: ThemedSwitchProps) {
  const { colors } = useTheme();
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ true: colors.primary }}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      {...knobProps}
    />
  );
}
