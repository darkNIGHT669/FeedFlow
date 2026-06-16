// FeedFlow Design System and Theme Rules
export const theme = {
  colors: {
    background: '#07080b',
    backgroundLight: '#11131c',
    card: 'rgba(20, 24, 35, 0.65)',
    cardHover: 'rgba(30, 36, 50, 0.85)',
    border: 'rgba(255, 255, 255, 0.08)',
    textPrimary: '#FFFFFF',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    accent: '#fd1d1d', // Instagram red/pink
    success: '#10B981', // Emerald green
    error: '#EF4444', // Red
    warning: '#F59E0B', // Amber
    info: '#3B82F6', // Blue
  },
  gradients: {
    instagram: ['#833ab4', '#fd1d1d', '#fcb045'],
    boost: ['#047857', '#10b981', '#34d399'],
    mute: ['#be123c', '#ef4444', '#f87171'],
    dark: ['#0f172a', '#020617'],
    glass: ['rgba(255, 255, 255, 0.07)', 'rgba(255, 255, 255, 0.02)'],
    glow: ['rgba(253, 29, 29, 0.15)', 'rgba(0, 0, 0, 0)'],
  },
  typography: {
    h1: {
      fontSize: 28,
      fontWeight: '800',
      letterSpacing: -0.5,
    },
    h2: {
      fontSize: 22,
      fontWeight: '700',
      letterSpacing: -0.3,
    },
    h3: {
      fontSize: 18,
      fontWeight: '600',
    },
    body: {
      fontSize: 14,
      fontWeight: '400',
      lineHeight: 20,
    },
    caption: {
      fontSize: 12,
      fontWeight: '500',
    },
  },
  layout: {
    borderRadius: {
      sm: 8,
      md: 14,
      lg: 24,
      round: 9999,
    },
    padding: {
      xs: 6,
      sm: 12,
      md: 18,
      lg: 24,
    },
  },
  glassmorphism: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  }
};
