export const tokens = {
  bg: '#0A0E15',
  surface: '#212631',
  border: '#373F4E',
  mutedUi: '#4E576A',
  mutedUiSubtle: '#667085',
  header: '#FFFFFF',
  body: '#E0E4EB',
  secondary: '#BFC6D4',
  accent: '#F5A524',
  accentGlow: '#FFC866',
  accentDeep: '#B8741A',
  cool: '#5EEAD4',
} as const;

export type DesignTokens = typeof tokens;
