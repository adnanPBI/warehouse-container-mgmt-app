export const Colors = {
  primary: '#007AFF',
  primaryDark: '#0051D5',
  primaryLight: '#E3F2FD',

  success: '#34C759',
  successDark: '#28A745',
  successLight: '#D4EDDA',

  danger: '#FF3B30',
  dangerDark: '#DC3545',
  dangerLight: '#F8D7DA',

  warning: '#FFC107',
  warningDark: '#E0A800',
  warningLight: '#FFF3CD',

  info: '#17A2B8',
  infoDark: '#117A8B',
  infoLight: '#D1ECF1',

  dark: '#333333',
  darkGray: '#666666',
  gray: '#999999',
  lightGray: '#DDDDDD',

  background: '#F5F5F5',
  white: '#FFFFFF',
  black: '#000000',

  text: '#333333',
  textSecondary: '#666666',
  textLight: '#999999',

  border: '#DDDDDD',
  borderLight: '#EEEEEE',

  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const FontSizes = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 20,
  xxxl: 24,
  huge: 28,
  massive: 32,
};

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  round: 999,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
};

export const Typography = {
  h1: {
    fontSize: FontSizes.massive,
    fontWeight: 'bold' as const,
    color: Colors.text,
  },
  h2: {
    fontSize: FontSizes.xxxl,
    fontWeight: 'bold' as const,
    color: Colors.text,
  },
  h3: {
    fontSize: FontSizes.xxl,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  body: {
    fontSize: FontSizes.lg,
    color: Colors.text,
  },
  bodySmall: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
  },
  caption: {
    fontSize: FontSizes.sm,
    color: Colors.textLight,
  },
};
