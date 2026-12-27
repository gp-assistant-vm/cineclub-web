export interface ThemePalette {
  bg: string;
  surface: string;
  card: string;
  well: string;
  ink: string;
  inkMuted: string;
  inkSubtle: string;
  border: string;
  borderStrong: string;
  accent: string;
  accentHover: string;
  accentTint: string;
  onAccent: string;
  sage: string;
  sageTint: string;
  sageBorder: string;
  reserved: string;
  reservedBorder: string;
  error: string;
  white: string;
}

export const darkPalette: ThemePalette = {
  bg: '#0b0c10',
  surface: '#14161d',
  card: '#1c1f29',
  well: '#252936',
  ink: '#f9fafb',
  inkMuted: '#9ca3af',
  inkSubtle: '#6b7280',
  border: 'rgba(255, 255, 255, 0.09)',
  borderStrong: 'rgba(255, 255, 255, 0.2)',
  accent: '#f5c518',
  accentHover: '#ffd644',
  accentTint: 'rgba(245, 197, 24, 0.14)',
  onAccent: '#0b0c10',
  sage: '#34d399',
  sageTint: 'rgba(52, 211, 153, 0.12)',
  sageBorder: 'rgba(52, 211, 153, 0.35)',
  reserved: '#3b2328',
  reservedBorder: '#7f1d1d',
  error: '#f87171',
  white: '#ffffff',
};

export const colors = darkPalette;
