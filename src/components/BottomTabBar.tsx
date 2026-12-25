import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { Fonts } from '../constants/typography';
import { PressableScale } from './PressableScale';

export type TabKey = 'daily' | 'calendar' | 'finder' | 'me';

/** Height without the bottom safe-area inset. */
export const TAB_BAR_HEIGHT = 52;

const TABS: { key: TabKey; label: string; name: string }[] = [
  { key: 'daily',    label: '日',   name: '今日' },
  { key: 'calendar', label: '月',   name: '月曆' },
  { key: 'finder',   label: '擇吉', name: '擇吉日' },
  { key: 'me',       label: '我',   name: '我的' },
];

interface Props {
  active: TabKey;
  onChange: (key: TabKey) => void;
}

export function BottomTabBar({ active, onChange }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        { backgroundColor: colors.background, borderTopColor: colors.frame, paddingBottom: insets.bottom },
      ]}
    >
      {TABS.map(({ key, label, name }) => {
        const selected = key === active;
        return (
          <PressableScale
            key={key}
            onPress={() => onChange(key)}
            style={styles.tab}
            accessibilityRole="tab"
            aria-selected={selected}
            accessibilityLabel={name}
          >
            {/* The selected tab is a seal, so it stands out without relying on colour (#63). */}
            <View style={[styles.seal, selected && { backgroundColor: colors.stamp }]}>
              <Text
                style={[
                  styles.label,
                  { color: selected ? colors.onStamp : colors.muted, fontFamily: selected ? Fonts.black : Fonts.bold },
                ]}
              >
                {label}
              </Text>
            </View>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 2,
  },
  tab: {
    flex: 1,
    minHeight: TAB_BAR_HEIGHT - 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seal: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  label: {
    fontSize: 20,
    lineHeight: 30,
    includeFontPadding: false,
  },
});
