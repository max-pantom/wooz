/**
 * Wooz design system
 * Bold red and yellow identity - physical camera feel
 */

export const colors = {
  primary: '#DA1717',      // Dominant red
  casing: '#DA1717',       // Device body
  secondary: '#FFEA2A',    // Yellow capture button / accents
  zoom: '#00EF40',         // Green zoom control (Figma)
  recent: '#B39DDB',       // Purple recent photo
  black: '#0D0D0D',        // Near black text
  offWhite: '#F5F5F0',     // Off white surfaces
  white: '#FFFFFF',
} as const;

export const typography = {
  fontFamily: 'System',
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
    huge: 48,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;
