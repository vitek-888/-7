export const COLORS = {
  background: '#0A0E1A',
  surface: '#111827',
  surfaceLight: '#1C2333',
  surfaceBorder: '#1E2D3D',
  primary: '#3B82F6',
  primaryDark: '#1D4ED8',
  accent: '#10B981',
  accentDark: '#059669',
  danger: '#EF4444',
  dangerDark: '#DC2626',
  warning: '#F59E0B',
  warningDark: '#D97706',
  text: '#F9FAFB',
  textSecondary: '#9CA3AF',
  textMuted: '#4B5563',
  buy: '#10B981',
  sell: '#EF4444',
  hold: '#F59E0B',
  gold: '#F59E0B',
  purple: '#8B5CF6',
  chart: {
    line: '#3B82F6',
    positive: '#10B981',
    negative: '#EF4444',
    grid: '#1E2D3D',
    label: '#9CA3AF'
  }
};

export const FONTS = {
  regular: 'System',
  sizes: { xs: 11, sm: 13, md: 15, lg: 18, xl: 22, xxl: 28, xxxl: 36 }
};

export const SPACING = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32
};

export const RADIUS = {
  sm: 6, md: 10, lg: 14, xl: 18, full: 9999
};

export const SHADOWS = {
  sm: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.3, shadowRadius: 3, elevation: 2 },
  md: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 5 },
  lg: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 16, elevation: 8 },
  glow: (color) => ({ shadowColor: color, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 12, elevation: 5 })
};
