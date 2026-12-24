import { TextStyle } from 'react-native';

/**
 * Noto Serif TC, cut down to the characters the app can show. Rebuild with
 * `npm run build:fonts` after adding text that uses new characters. Anything
 * not in the subset, such as text the user types, uses the system font.
 */
export const Fonts = {
  regular: 'NotoSerifTC_400Regular',
  bold: 'NotoSerifTC_700Bold',
  black: 'NotoSerifTC_900Black',
} as const;

/**
 * Fonts of the 簡約 pages: Outfit for figures and headings, Inter for text. They
 * are cut down to Latin characters, so Chinese text uses the system font.
 */
export const SimpleFonts = {
  regular: 'Inter_500Medium',
  strong: 'Inter_600SemiBold',
  bold: 'Outfit_700Bold',
  black: 'Outfit_800ExtraBold',
} as const;

/** Fonts for a component that appears in both styles. */
export type FontSet = Record<keyof typeof Fonts, string>;

export const FONT_ASSETS = {
  [Fonts.regular]: require('../../assets/fonts/NotoSerifTC_400Regular.ttf'),
  [Fonts.bold]: require('../../assets/fonts/NotoSerifTC_700Bold.ttf'),
  [Fonts.black]: require('../../assets/fonts/NotoSerifTC_900Black.ttf'),
  [SimpleFonts.regular]: require('../../assets/fonts/Inter_500Medium.ttf'),
  [SimpleFonts.strong]: require('../../assets/fonts/Inter_600SemiBold.ttf'),
  [SimpleFonts.bold]: require('../../assets/fonts/Outfit_700Bold.ttf'),
  [SimpleFonts.black]: require('../../assets/fonts/Outfit_800ExtraBold.ttf'),
};

/**
 * Noto Serif TC digits, as fractions of the font size, measured from the top of
 * the natural line box. `BigNumeral` crops the line box to them, because the
 * font leaves a large gap above and below digits.
 */
export const DigitBox = { top: 0.375, height: 0.805 } as const;

export const Typography = {
  // Heading tier
  heroGanzhi: {
    fontFamily: Fonts.black,
    fontSize: 40,
    lineHeight: 48,
  } as TextStyle,
  headingLG: {
    fontFamily: Fonts.black,
    fontSize: 28,
    lineHeight: 38,
  } as TextStyle,
  screenHeader: {
    fontFamily: Fonts.black,
    fontSize: 22,
    letterSpacing: 2,
    lineHeight: 32,
  } as TextStyle,
  cardTitle: {
    fontFamily: Fonts.black,
    fontSize: 22,
    lineHeight: 32,
  } as TextStyle,
  clashName: {
    fontFamily: Fonts.black,
    fontSize: 17,
    lineHeight: 25,
  } as TextStyle,
  calendarDay: {
    fontFamily: Fonts.bold,
    fontSize: 25,
    lineHeight: 31,
  } as TextStyle,
  sectionTitle: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    letterSpacing: 1,
    lineHeight: 24,
  } as TextStyle,
  toggleActive: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    lineHeight: 24,
  } as TextStyle,
  weekDay: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    lineHeight: 24,
  } as TextStyle,
  dateSummary: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    lineHeight: 26,
  } as TextStyle,
  cellValue: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    lineHeight: 26,
  } as TextStyle,

  // Body tier
  jieqiBanner: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 22,
  } as TextStyle,
  body: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 22,
  } as TextStyle,
  bodyMedium: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    lineHeight: 22,
  } as TextStyle,

  // Caption tier. Nothing is smaller than 12.
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 19,
  } as TextStyle,
  badgeText: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 18,
  } as TextStyle,
  lunarDateCell: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 17,
  } as TextStyle,
  microCaption: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 18,
  } as TextStyle,
} as const;
