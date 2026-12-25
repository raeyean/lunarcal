import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Fonts, Typography } from '../constants/typography';
import { Spacing } from '../constants/spacing';
import { HeaderTitle } from './HeaderTitle';
import { IconButton } from './IconButton';
import { PerforatedEdge } from './PerforatedEdge';
import { SwipeHint } from './SwipeHint';

/** Height of the band without its torn edge. */
export const BAND_HEIGHT = 52;

interface Step {
  onPress: () => void;
  label: string;
}

interface AlmanacBandProps {
  title: string;
  /** Opens the date sheet from the title. */
  onPressTitle?: () => void;
  /** Small text either side of the title, e.g. 丙午年 and 2026. */
  left?: string;
  right?: string;
  /** ‹ and › buttons. */
  prev?: Step;
  next?: Step;
  /** Button at the right end, for pages without steps. */
  action?: React.ReactNode;
  /** Show the one-time swipe hint. Only for the centre panel of a page that can be swiped. */
  swipeHint?: boolean;
}

/** Red page header with a torn lower edge, shared by all four tabs. It never animates, so it holds still between tabs. */
export function AlmanacBand({ title, onPressTitle, left, right, prev, next, action, swipeHint = false }: AlmanacBandProps) {
  const { colors } = useTheme();
  const text = { color: colors.onBand };

  return (
    <View>
      <View style={[styles.band, { backgroundColor: colors.band }]}>
        {prev ? <StepButton glyph="‹" step={prev} /> : <View style={styles.side} />}
        <View style={styles.titles}>
          {left ? <Text style={[styles.sideText, styles.leftText, text]}>{left}</Text> : null}
          <HeaderTitle title={title} color={colors.onBand} style={Typography.screenHeader} onPress={onPressTitle} />
          {right ? <Text style={[styles.sideText, styles.rightText, text]}>{right}</Text> : null}
        </View>
        {next ? <StepButton glyph="›" step={next} /> : <View style={styles.side}>{action}</View>}
      </View>
      <PerforatedEdge color={colors.band} />
      {swipeHint ? <SwipeHint top={BAND_HEIGHT + Spacing.md} /> : null}
    </View>
  );
}

function StepButton({ glyph, step }: { glyph: string; step: Step }) {
  const { colors } = useTheme();
  return (
    <IconButton onPress={step.onPress} accessibilityLabel={step.label} variant="ghost">
      <Text style={[styles.arrow, { color: colors.onBand }]}>{glyph}</Text>
    </IconButton>
  );
}

const styles = StyleSheet.create({
  band: {
    minHeight: BAND_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
  },
  side: {
    minWidth: 44,
    alignItems: 'center',
  },
  titles: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideText: {
    ...Typography.sectionTitle,
    position: 'absolute',
  },
  leftText: { left: 0 },
  rightText: { right: 0 },
  arrow: {
    fontFamily: Fonts.bold,
    fontSize: 24,
    lineHeight: 32,
    marginTop: -6, // the glyph sits low in its line
  },
});
