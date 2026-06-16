import type { Config } from 'tailwindcss';

// Mirrors @habitseed/design tokens. Kept inline so the Tailwind config loads
// without resolving the workspace TS package at build time.
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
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
          50: '#f8f6f3',
          100: '#ece7e0',
          400: '#9c8e7d',
          700: '#5b4f42',
          900: '#33291e',
        },
      },
      borderRadius: {
        xl: '20px',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
