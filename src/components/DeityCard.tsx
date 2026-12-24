import React from 'react';
import { View, Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { DEITY_LABEL, deityColor, type DeityKind } from '../constants/colors';
import { withOpacity } from '../constants/colorUtils';
import type { DeityDay } from '../data/deityDays';
import { Fonts, type FontSet } from '../constants/typography';
import { Spacing } from '../constants/spacing';
import { Radius } from '../constants/radius';

interface LookProps {
  fonts?: FontSet;
  style?: StyleProp<ViewStyle>;
}

interface DeityCardProps extends LookProps {
  deity: DeityDay;
  /** Optional traditional practices line, e.g. 宜焚香·誦經·布施·放生 */
  practices?: string;
}

/** Sacred-day card — used on daily editorial view + date detail. */
export function DeityCard({ deity, practices = '宜焚香 · 誦經 · 布施 · 放生', fonts = Fonts, style }: DeityCardProps) {
  const { colors } = useTheme();
  const c = deityColor(deity.kind, colors);
  return (
    <View style={[styles.wrap, { backgroundColor: withOpacity(c, 0.1), borderColor: withOpacity(c, 0.2) }, style]}>
      <View style={[styles.badge, { backgroundColor: c }]}>
        <Text style={[styles.glyph, { fontFamily: fonts.black, color: colors.onPrimary }]}>{deity.deity[0]}</Text>
      </View>
      <View style={styles.body}>
        <Text style={[styles.kicker, { fontFamily: fonts.bold, color: c }]}>
          {DEITY_LABEL[deity.kind]} · 神聖之日
        </Text>
        <Text style={[styles.name, { fontFamily: fonts.black, color: colors.foreground }]}>{deity.name}</Text>
        <Text style={[styles.practices, { fontFamily: fonts.regular, color: colors.subtleText }]}>{practices}</Text>
      </View>
    </View>
  );
}

interface UpcomingDeityProps extends LookProps {
  deity: DeityDay;
  daysAway: number;
  /** lunar.monthCn / lunar.dayCn for the upcoming date — short label e.g. "三/十五" */
  lunarLabel: string;
}

/** Dashed teaser shown on daily view when today isn't a deity day. */
export function UpcomingDeity({ deity, daysAway, lunarLabel, fonts = Fonts, style }: UpcomingDeityProps) {
  const { colors } = useTheme();
  const c = deityColor(deity.kind, colors);
  return (
    <View style={[styles.upcomingWrap, { borderColor: withOpacity(c, 0.6) }, style]}>
      <View style={[styles.upcomingBadge, { borderColor: c }]}>
        <Text style={[styles.upcomingGlyph, { fontFamily: fonts.black, color: c }]}>{deity.deity[0]}</Text>
      </View>
      <View style={styles.body}>
        <Text style={[styles.kickerMono, { fontFamily: fonts.regular, color: colors.muted }]}>
          即將來臨 · {daysAway}日後
        </Text>
        <Text style={[styles.upcomingName, { fontFamily: fonts.bold, color: colors.foreground }]}>{deity.name}</Text>
      </View>
      <Text style={[styles.lunarBadge, { fontFamily: fonts.bold, color: c }]}>{lunarLabel}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  badge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: {
    fontSize: 22,
    lineHeight: 31,
    includeFontPadding: false,
  },
  body: {
    flex: 1,
  },
  kicker: {
    fontSize: 13,
    letterSpacing: 1.6,
  },
  kickerMono: {
    fontSize: 13,
    letterSpacing: 1.6,
  },
  name: {
    fontSize: 16,
    marginTop: 3,
    lineHeight: 22,
  },
  practices: {
    fontSize: 13,
    marginTop: 2,
  },
  upcomingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  upcomingBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  upcomingGlyph: {
    fontSize: 18,
    lineHeight: 26,
    includeFontPadding: false,
  },
  upcomingName: {
    fontSize: 14,
    marginTop: 2,
  },
  lunarBadge: {
    fontSize: 13,
    letterSpacing: 0.8,
  },
});
