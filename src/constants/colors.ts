export type ThemeColors = { [K in keyof typeof LightColors]: string };

/** 風格: how the app looks. 通書 is the printed almanac page, 簡約 the plain one. */
export type Style = 'tongshu' | 'simple';

// Printed-almanac palette: warm paper, vermilion and black ink; the dark theme
// is black lacquer with gold rules. `primary` is for text and icons; use
// `stamp` / `onStamp` for filled red areas (the two differ in dark mode).
export const LightColors = {
  // brand / accent
  primary: '#b3261a',          // vermilion (宜)
  primaryLight: '#f3dccd',     // vermilion wash
  primarySoft: 'rgba(179,38,26,0.1)',
  ji: '#241c16',               // black ink (忌)
  accent: '#9a6b1f',           // antique gold

  // printed blocks
  band: '#b3261a',             // page header
  onBand: '#fff6e0',
  stamp: '#b3261a',            // 宜 seal, selected day, primary buttons
  onStamp: '#fff6e0',
  jiStamp: '#241c16',          // 忌 seal
  onJiStamp: '#fff6e0',

  // table lines
  frame: '#b3261a',            // outer border
  rule: '#b3261a',             // lines between cells
  ruleSoft: '#dba99a',         // calendar grid

  // surfaces
  background: '#f7f1e1',       // paper
  surface: '#fdf9ee',
  surfaceElevated: '#fffdf6',  // cards/sheets above surface
  chip: '#efe5cd',
  overlay: 'rgba(36,28,22,0.5)',  // modal scrim
  subtleSurface: 'rgba(36,28,22,0.04)',
  subtleBorder: 'rgba(36,28,22,0.12)',

  // ink scale
  foreground: '#241c16',
  jiDark: '#241c16',
  subtleText: '#5f4536',
  muted: '#8a5a44',
  mutedSoft: 'rgba(138,90,68,0.16)',
  inkSoft: '#5f4536',

  // semantic state
  success: '#3d6b4a',          // jade
  danger: '#b3261a',
  info: '#3a4a5a',             // ink wash

  // text on the deity colours
  onPrimary: '#fff6e0',

  // structure
  divider: '#dba99a',
  line: '#dba99a',
  lineSoft: '#ead9c4',
  badgeBg: '#efe5cd',
  white: '#FFFFFF',

  // legacy aliases (still referenced by older components)
  whiteTranslucent80: 'rgba(255,253,246,0.85)',
  whiteTranslucent50: 'rgba(255,253,246,0.5)',
  festival: '#b3261a',
  festivalLight: '#f3dccd',
  jiShen: 'rgba(179,38,26,0.75)',

  // deity color tokens (kind → dot)
  deityFo: '#9a6b1f',           // 佛誕 — antique gold
  deityPusa: '#b3261a',         // 菩薩誕 — vermilion
  deityShen: '#3d6b4a',         // 神誕 — deep jade
  deityDao: '#6b3d6b',          // 道誕 — plum

  // moon (SVG) tokens
  moonSurface: '#f6dc98',
  moonShadow: '#2b2430',
  moonShadowSecondary: '#d9a94a',
  moonRim: 'rgba(36,28,22,0.25)',
  moonCrater: '#7a5a22',
} as const;

export const DarkColors: ThemeColors = {
  primary: '#ec7a63',
  primaryLight: '#3a1b13',
  primarySoft: 'rgba(236,122,99,0.16)',
  ji: '#efe3c8',
  accent: '#e6bf6f',

  band: '#7e1a11',
  onBand: '#f3d79a',
  stamp: '#b8321f',
  onStamp: '#fff0d0',
  jiStamp: '#efe3c8',
  onJiStamp: '#14100d',

  frame: '#8f6d33',
  rule: '#5b4724',
  ruleSoft: '#3b2e1a',

  background: '#14100d',
  surface: '#1c1611',
  surfaceElevated: '#241c15',
  chip: '#2a2015',
  overlay: 'rgba(0,0,0,0.65)',
  subtleSurface: 'rgba(255,240,208,0.05)',
  subtleBorder: 'rgba(255,240,208,0.12)',

  foreground: '#efe3c8',
  jiDark: '#efe3c8',
  subtleText: '#cdb98f',
  muted: '#b39a6b',
  mutedSoft: 'rgba(179,154,107,0.18)',
  inkSoft: '#cdb98f',

  success: '#86c79a',
  danger: '#ec7a63',
  info: '#8fa3ba',

  onPrimary: '#14100d',

  divider: '#3b2e1a',
  line: '#5b4724',
  lineSoft: '#2a2015',
  badgeBg: '#2a2015',
  white: '#FFFFFF',

  whiteTranslucent80: 'rgba(20,16,13,0.85)',
  whiteTranslucent50: 'rgba(20,16,13,0.5)',
  festival: '#ec7a63',
  festivalLight: '#3a1b13',
  jiShen: 'rgba(236,122,99,0.75)',

  deityFo: '#e6bf6f',
  deityPusa: '#ec7a63',
  deityShen: '#86c79a',
  deityDao: '#c39bd0',

  moonSurface: '#f8ecc6',
  moonShadow: '#2a2430',
  moonShadowSecondary: '#c9a86a',
  moonRim: 'rgba(255,240,208,0.3)',
  moonCrater: '#6b5a34',
} as const;

// 簡約: rice paper, ink and hairlines. The band takes the page colour, so the
// screens both styles share get a plain header.
const SimpleLightColors: ThemeColors = {
  ...LightColors,
  primary: '#a02617',
  primaryLight: '#f4e6e0',
  primarySoft: 'rgba(160,38,23,0.12)',
  ji: '#3a4a5a',
  accent: '#7d6430',

  band: '#f6f3ec',
  onBand: '#1a1816',
  stamp: '#a02617',
  onStamp: '#fffdf6',
  jiStamp: '#3a4a5a',
  onJiStamp: '#fffdf6',

  frame: '#dcd4c4',
  rule: '#dcd4c4',
  ruleSoft: '#e8e1d2',

  background: '#f6f3ec',
  surface: '#fffdf6',
  surfaceElevated: '#ffffff',
  chip: '#f0ead8',
  overlay: 'rgba(26,24,22,0.45)',

  foreground: '#1a1816',
  jiDark: '#1a1816',
  subtleText: '#5a544c',
  muted: '#6e675d',
  mutedSoft: 'rgba(154,147,137,0.18)',
  inkSoft: '#5a544c',

  danger: '#a02617',
  onPrimary: '#fffdf6',

  divider: '#dcd4c4',
  line: '#dcd4c4',
  lineSoft: '#e8e1d2',
  badgeBg: '#f0ead8',

  festival: '#a02617',
  festivalLight: '#f4e6e0',
  jiShen: 'rgba(160,38,23,0.75)',

  deityFo: '#7d6430',
  deityPusa: '#a02617',

  moonSurface: '#fffdf6',
  moonShadow: '#1a1d2a',
  moonShadowSecondary: '#d8cda8',
};

const SimpleDarkColors: ThemeColors = {
  ...DarkColors,
  primary: '#e07a64',
  primaryLight: '#3a1f18',
  primarySoft: 'rgba(212,99,77,0.18)',
  ji: '#8fa3b8',
  accent: '#c9a86a',

  band: '#0e0d0b',
  onBand: '#f0e9d9',
  stamp: '#d4634d',
  onStamp: '#0e0d0b',
  jiStamp: '#8fa3b8',
  onJiStamp: '#0e0d0b',

  frame: '#2c2820',
  rule: '#2c2820',
  ruleSoft: '#1f1c16',

  background: '#0e0d0b',
  surface: '#16140f',
  surfaceElevated: '#1f1c16',
  chip: '#1f1b14',
  overlay: 'rgba(0,0,0,0.6)',

  foreground: '#f0e9d9',
  jiDark: '#f0e9d9',
  subtleText: '#a89f8a',
  muted: '#8f826d',
  mutedSoft: 'rgba(168,159,138,0.18)',
  inkSoft: '#a89f8a',

  danger: '#e07a64',
  onPrimary: '#0e0d0b',

  divider: '#2c2820',
  line: '#2c2820',
  lineSoft: '#1f1c16',
  badgeBg: '#1f1b14',

  festival: '#e07a64',
  festivalLight: '#3a1f18',
  jiShen: 'rgba(212,99,77,0.75)',

  deityFo: '#c9a86a',
  deityPusa: '#e07a64',

  moonSurface: '#f4ecd8',
};

export function paletteFor(style: Style, isDark: boolean): ThemeColors {
  if (style === 'simple') return isDark ? SimpleDarkColors : SimpleLightColors;
  return isDark ? DarkColors : LightColors;
}

// Keep backwards-compatible export for any remaining static references
export const Colors = LightColors;

// Deity-kind helper
export type DeityKind = 'fo' | 'pusa' | 'shen' | 'dao';
export const DEITY_LABEL: Record<DeityKind, string> = {
  fo: '佛誕',
  pusa: '菩薩',
  shen: '神誕',
  dao: '道',
};
export function deityColor(kind: DeityKind, colors: ThemeColors): string {
  switch (kind) {
    case 'fo':   return colors.deityFo;
    case 'pusa': return colors.deityPusa;
    case 'shen': return colors.deityShen;
    case 'dao':  return colors.deityDao;
  }
}
