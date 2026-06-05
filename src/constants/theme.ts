export const Colors = {
  bgPrimary: '#000000',
  bgSurface: '#0d0d0d',
  bgCard: '#111111',
  bgCardAlt: '#161616',

  greenMatrix: '#00ff41',
  greenDim: '#00cc33',
  greenDark: '#003300',
  greenGlow: 'rgba(0,255,65,0.15)',

  border: '#1a2e1a',
  borderBright: '#2a4a2a',

  textPrimary: '#ffffff',
  textSecondary: '#aaaaaa',
  textMuted: '#555555',

  profit: '#00ff41',
  loss: '#ff3333',
  warning: '#ffaa00',
  neutral: '#888888',

  tabActive: '#00ff41',
  tabInactive: '#444444',
} as const;

export const Typography = {
  fontMono: 'monospace' as const,
  fontSans: 'System' as const,

  size: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 20,
    xxl: 28,
    xxxl: 40,
  },

  weight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    heavy: '900' as const,
  },
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const Radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

export const Shadow = {
  glow: {
    shadowColor: '#00ff41',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;
