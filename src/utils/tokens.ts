export const tokens = {
  bg: '#080808',
  deepBlack: '#000000',
  charcoal: '#1A1A1A',
  surface: '#1A1A1A',
  silver: '#C4C4C4',
  grey: '#777777',
  border: '#2B2B2B',
  white: '#FFFFFF',
  header: '#FFFFFF',
  body: '#E5E5E5',
  secondary: '#C4C4C4',
  muted: '#777777',
  accent: '#FFB020',
  accentGlow: '#FFC866',
  accentDeep: '#CC8810',
  screenIdle: '#1F1912',
} as const;

export type DesignTokens = typeof tokens;
