import React from 'react';
import { Text, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Typography } from '../constants/typography';
import { PressableScale } from './PressableScale';
import { RuledRow, RuledTable } from './Ruled';

interface SegmentedControlProps<T extends string | number> {
  options: { value: T; label: string; accessibilityLabel?: string }[];
  selected: T;
  onSelect: (value: T) => void;
  /** What the choice is about, for screen readers. */
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
}

/** One choice out of a few, as a single ruled row. */
export function SegmentedControl<T extends string | number>({
  options, selected, onSelect, accessibilityLabel, style,
}: SegmentedControlProps<T>) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel} style={style}>
      <RuledTable>
        <RuledRow first>
          {options.map((option, i) => {
            const isSelected = option.value === selected;
            return (
              <View
                key={option.value}
                style={[
                  styles.cell,
                  i > 0 && { borderLeftWidth: 1, borderLeftColor: colors.rule },
                  isSelected && { backgroundColor: colors.stamp },
                ]}
              >
                <PressableScale
                  style={styles.button}
                  onPress={() => onSelect(option.value)}
                  accessibilityRole="radio"
                  accessibilityLabel={option.accessibilityLabel ?? option.label}
                  aria-checked={isSelected}
                >
                  <Text style={[Typography.dateSummary, { color: isSelected ? colors.onStamp : colors.foreground }]}>
                    {option.label}
                  </Text>
                </PressableScale>
              </View>
            );
          })}
        </RuledRow>
      </RuledTable>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    flex: 1,
  },
  button: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
