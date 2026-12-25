import React from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { Typography, Fonts } from '../constants/typography';
import { Spacing } from '../constants/spacing';
import { Radius } from '../constants/radius';
import { AnimatedSheet } from './AnimatedSheet';
import { IconButton } from './IconButton';
import type { ShichenSlot } from '../utils/lunar';

interface ShichenSheetProps {
  visible: boolean;
  shichen: ShichenSlot[];
  onClose: () => void;
}

const EXPLAIN = '十二時辰將一晝夜分為十二段，每段兩小時，由地支命名。每個時辰有一位天神輪值，黃道六時為吉，黑道六時為凶，作擇時參考。';

export function ShichenSheet({ visible, shichen, onClose }: ShichenSheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();

  const luckColor = (luck: ShichenSlot['luck']): string =>
    luck === '吉' ? colors.primary : colors.ji;
  const luckBg = (luck: ShichenSlot['luck']): string =>
    luck === '吉' ? colors.primaryLight : colors.badgeBg;

  return (
    <AnimatedSheet
      visible={visible}
      onClose={onClose}
      maxHeight={windowHeight * 0.8}
      style={styles.sheet}
      header={
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>十二時辰</Text>
          <IconButton
            onPress={onClose}
            accessibilityLabel="關閉"
            variant="ghost"
            style={styles.closeButton}
          >
            <Text style={[styles.closeGlyph, { color: colors.primary }]}>✕</Text>
          </IconButton>
        </View>
      }
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: Spacing.xl + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.explain, { color: colors.subtleText }]}>{EXPLAIN}</Text>
        {shichen.map((s, idx) => (
          <View
            key={s.name}
            style={[
              styles.row,
              idx < shichen.length - 1 && {
                borderBottomColor: colors.lineSoft,
                borderBottomWidth: StyleSheet.hairlineWidth,
              },
            ]}
          >
            <View style={styles.rowLeft}>
              <Text style={[styles.shichenName, { color: colors.foreground }]}>{s.name}</Text>
              <Text style={[styles.shichenLabel, { color: colors.subtleText }]}>{s.label}</Text>
            </View>
            <View style={styles.rowMid}>
              <Text style={[styles.range, { color: colors.foreground }]}>{s.range}</Text>
              <Text style={[styles.ganzhi, { color: colors.muted }]}>{s.ganzhi}</Text>
            </View>
            <View style={[styles.luckChip, { backgroundColor: luckBg(s.luck) }]}>
              <Text style={[styles.luckText, { color: luckColor(s.luck) }]}>{s.luck}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </AnimatedSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    paddingHorizontal: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.cardTitle,
  },
  closeButton: {
    minWidth: 44,
    minHeight: 44,
  },
  closeGlyph: {
    fontFamily: Fonts.bold,
    fontSize: 16,
  },
  scroll: {
    flexGrow: 0,
  },
  explain: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: Spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  rowLeft: {
    width: 80,
  },
  shichenName: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    lineHeight: 22,
  },
  shichenLabel: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    marginTop: 1,
  },
  rowMid: {
    flex: 1,
  },
  range: {
    fontFamily: Fonts.bold,
    fontSize: 13,
  },
  ganzhi: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    marginTop: 2,
  },
  luckChip: {
    minWidth: 44,
    minHeight: 32,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  luckText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
  },
});
