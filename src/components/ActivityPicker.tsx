import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Typography } from '../constants/typography';
import { ACTIVITY_CATEGORIES, ALL_ACTIVITIES } from '../constants/activities';
import { Spacing } from '../constants/spacing';
import { Radius } from '../constants/radius';
import { Chevron } from './Chevron';
import { PressableScale } from './PressableScale';
import { RuledTable } from './Ruled';
import { Press } from '../constants/motion';

interface ActivityPickerProps {
  selected: string | null;
  onSelect: (activity: string) => void;
}

const SECTIONS = [...ACTIVITY_CATEGORIES, { key: 'all', label: '顯示全部', activities: ALL_ACTIVITIES }];

export function ActivityPicker({ selected, onSelect }: ActivityPickerProps) {
  const { colors } = useTheme();
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  return (
    <RuledTable>
      {SECTIONS.map(({ key, label, activities }, i) => {
        const expanded = expandedKey === key;
        // Keep the choice visible once its section is closed.
        const chosen = !expanded && key !== 'all' && selected && activities.includes(selected) ? selected : null;
        return (
          <View key={key} style={i > 0 && { borderTopWidth: 1, borderTopColor: colors.rule }}>
            <PressableScale scaleTo={Press.card}
              style={styles.header}
              onPress={() => setExpandedKey(expanded ? null : key)}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ expanded }}
            >
              <Text style={[Typography.cellValue, styles.label, { color: key === 'all' ? colors.muted : colors.foreground }]}>
                {label}
              </Text>
              {chosen ? <Text style={[Typography.dateSummary, { color: colors.primary }]}>{chosen}</Text> : null}
              <Chevron expanded={expanded} size={14} color={colors.muted} />
            </PressableScale>
            {expanded && (
              <View style={styles.chips}>
                {activities.map(activity => {
                  const isSelected = selected === activity;
                  return (
                    <PressableScale
                      key={activity}
                      style={[
                        styles.chip,
                        { borderColor: isSelected ? colors.stamp : colors.line },
                        isSelected && { backgroundColor: colors.stamp },
                      ]}
                      onPress={() => onSelect(activity)}
                      accessibilityRole="button"
                      accessibilityLabel={activity}
                      accessibilityState={{ selected: isSelected }}
                    >
                      <Text style={[Typography.dateSummary, { color: isSelected ? colors.onStamp : colors.foreground }]}>
                        {activity}
                      </Text>
                    </PressableScale>
                  );
                })}
              </View>
            )}
          </View>
        );
      })}
    </RuledTable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    minHeight: 50,
    paddingHorizontal: 14,
  },
  label: {
    flex: 1,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: Radius.sm,
  },
});
