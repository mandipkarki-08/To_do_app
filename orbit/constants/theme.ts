export const orbitFonts = {
  /** System stacks — swap for custom loaded fonts later */
  sans: 'System',
  mono: 'SpaceMono',
};

export const orbitRadii = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
};

export type OrbitPalette = {
  mode: 'light' | 'dark';
  bg: string;
  bgElevated: string;
  meshTop: string;
  meshBottom: string;
  text: string;
  textMuted: string;
  border: string;
  glassBorder: string;
  shadow: string;
  success: string;
  warn: string;
  danger: string;
  chartFill: string;
};

export const lightPalette: OrbitPalette = {
  mode: 'light',
  bg: '#F4F6FB',
  bgElevated: 'rgba(255,255,255,0.82)',
  meshTop: '#E8EEFF',
  meshBottom: '#FDF5FF',
  text: '#0B1020',
  textMuted: 'rgba(11,16,32,0.55)',
  border: 'rgba(11,16,32,0.08)',
  glassBorder: 'rgba(255,255,255,0.65)',
  shadow: 'rgba(15, 23, 42, 0.12)',
  success: '#22C55E',
  warn: '#F59E0B',
  danger: '#EF4444',
  chartFill: 'rgba(99, 102, 241, 0.35)',
};

export const darkPalette: OrbitPalette = {
  mode: 'dark',
  bg: '#070A12',
  bgElevated: 'rgba(18, 22, 36, 0.72)',
  meshTop: '#12172A',
  meshBottom: '#1A0F24',
  text: '#F4F6FF',
  textMuted: 'rgba(244,246,255,0.55)',
  border: 'rgba(255,255,255,0.08)',
  glassBorder: 'rgba(255,255,255,0.12)',
  shadow: 'rgba(0, 0, 0, 0.45)',
  success: '#4ADE80',
  warn: '#FBBF24',
  danger: '#F87171',
  chartFill: 'rgba(129, 140, 248, 0.45)',
};

export function paletteFor(scheme: 'light' | 'dark' | null | undefined): OrbitPalette {
  return scheme === 'dark' ? darkPalette : lightPalette;
}
