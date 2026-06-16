/**
 * Shared design tokens for HabitSeed. Kept framework-agnostic so the web
 * (Tailwind) and mobile (NativeWind) apps render the same green "Seed" theme.
 */

/** Primary green ("seed") scale, plus neutrals used across both apps. */
export const colors = {
  seed: {
    50: '#ebfbee',
    100: '#d3f9d8',
    200: '#b2f2bb',
    300: '#8ce99a',
    400: '#69db7c',
    500: '#51cf66',
    600: '#40c057',
    700: '#37b24d',
    800: '#2f9e44',
    900: '#2b8a3e',
  },
  bark: {
    // warm neutral for text/soil accents
    50: '#f8f6f3',
    100: '#ece7e0',
    400: '#9c8e7d',
    700: '#5b4f42',
    900: '#33291e',
  },
  ink: '#10231a',
  paper: '#ffffff',
  paperDark: '#0f1511',
} as const;

/** Curated accent colors offered when creating a habit. */
export const habitPalette = [
  '#2f9e44',
  '#37b24d',
  '#51cf66',
  '#0ca678',
  '#1098ad',
  '#f59f00',
  '#e8590c',
  '#e64980',
  '#7048e8',
] as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 20,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export type ColorScale = typeof colors;
