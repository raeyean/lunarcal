import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { paletteFor, type Style, type ThemeColors } from '../constants/colors';
import { Fonts, SimpleFonts } from '../constants/typography';
import { Press } from '../constants/motion';
import { Spacing } from '../constants/spacing';
import { PressableScale } from './PressableScale';

const OPTIONS: { style: Style; name: string; Preview: React.FC<{ colors: ThemeColors }> }[] = [
  { style: 'tongshu', name: '通書', Preview: TongshuPreview },
  { style: 'simple', name: '簡約', Preview: SimplePreview },
];

/** 風格 setting: a small picture of each style's day page. */
export function StylePicker() {
  const { colors, isDark, style, setStyle } = useTheme();
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="風格">
      {OPTIONS.map(({ style: option, name, Preview }) => {
        const selected = option === style;
        return (
          <PressableScale
            key={option}
            scaleTo={Press.card}
            onPress={() => setStyle(option)}
            style={styles.option}
            accessibilityRole="radio"
            accessibilityLabel={name}
            aria-checked={selected}
          >
            <View style={[styles.ring, { borderColor: selected ? colors.primary : 'transparent' }]}>
              <Preview colors={paletteFor(option, isDark)} />
            </View>
            <Text style={[styles.name, { color: selected ? colors.primary : colors.foreground }]}>
              {selected ? '✓ ' : ''}{name}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

function TongshuPreview({ colors }: { colors: ThemeColors }) {
  const line = { borderColor: colors.rule };
  return (
    <View style={[styles.preview, { backgroundColor: colors.background, borderColor: colors.line }]}>
      <View style={[styles.band, { backgroundColor: colors.band }]} />
      <Text allowFontScaling={false} style={[styles.solarDay, { color: colors.primary }]}>23</Text>
      <View style={[styles.table, { borderColor: colors.frame }]}>
        {[0, 1, 2].map(row => (
          <View key={row} style={[styles.tableRow, line, row > 0 && { borderTopWidth: 1 }]}>
            {[0, 1, 2].map(cell => (
              <View key={cell} style={[styles.fill, line, cell > 0 && { borderLeftWidth: 1 }]} />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

function SimplePreview({ colors }: { colors: ThemeColors }) {
  return (
    <View style={[styles.preview, styles.simple, { backgroundColor: colors.background, borderColor: colors.line }]}>
      <View style={styles.simpleHero}>
        <Text allowFontScaling={false} style={[styles.lunarDay, { color: colors.foreground }]}>十五</Text>
        <View style={[styles.moon, { backgroundColor: colors.moonShadowSecondary }]} />
      </View>
      <View style={[styles.hairline, { backgroundColor: colors.line }]} />
      <View style={styles.yiji}>
        <Text allowFontScaling={false} style={[styles.yijiTitle, { color: colors.primary }]}>宜</Text>
        <Text allowFontScaling={false} style={[styles.yijiTitle, { color: colors.ji }]}>忌</Text>
      </View>
      <View style={styles.cards}>
        {[0, 1].map(card => (
          <View key={card} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  ring: {
    alignSelf: 'stretch',
    borderWidth: 2,
    borderRadius: 8,
    padding: 3,
  },
  name: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    lineHeight: 24,
  },
  preview: {
    height: 116,
    borderWidth: 1,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    flex: 1,
  },
  band: {
    height: 12,
  },
  solarDay: {
    fontFamily: Fonts.bold,
    fontSize: 34,
    lineHeight: 46,
    textAlign: 'center',
  },
  table: {
    flex: 1,
    marginHorizontal: Spacing.sm,
    marginBottom: Spacing.sm,
    borderWidth: 1,
  },
  tableRow: {
    flex: 1,
    flexDirection: 'row',
  },
  simple: {
    paddingHorizontal: 10,
    paddingVertical: Spacing.sm,
  },
  simpleHero: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lunarDay: {
    fontFamily: SimpleFonts.black,
    fontSize: 26,
    lineHeight: 34,
  },
  moon: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  hairline: {
    height: 1,
    marginTop: Spacing.xs,
  },
  yiji: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  yijiTitle: {
    flex: 1,
    fontFamily: SimpleFonts.black,
    fontSize: 15,
  },
  cards: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  card: {
    flex: 1,
    height: 14,
    borderWidth: 1,
    borderRadius: 3,
  },
});
