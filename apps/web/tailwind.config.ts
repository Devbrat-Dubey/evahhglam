import type { Config } from 'tailwindcss';

/**
 * Evahhglam design tokens.
 *
 * The palette is deliberately narrow — warm neutrals, a single metallic accent
 * and a deep ink for text. Jewelry photography carries the colour; the UI stays
 * quiet around it.
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: '#FDFBF7',
          50: '#FFFEFC',
          100: '#FDFBF7',
          200: '#F7F2E9',
          300: '#EFE7D8',
        },
        champagne: {
          DEFAULT: '#E8D9C0',
          100: '#F6EFE3',
          200: '#EFE3D0',
          300: '#E8D9C0',
          400: '#D8C4A3',
        },
        gold: {
          DEFAULT: '#B08D57',
          100: '#EBDCC4',
          200: '#D4B98C',
          300: '#C2A272',
          400: '#B08D57',
          500: '#957443',
          600: '#8A6D3F',
          700: '#6E5632',
        },
        ink: {
          DEFAULT: '#1C1A17',
          100: '#8A857D',
          200: '#6B655C',
          300: '#4A443B',
          400: '#2E2A25',
          500: '#1C1A17',
        },
        blush: {
          DEFAULT: '#D9A8A0',
          100: '#F5E6E3',
          200: '#E9C9C3',
        },
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        luxe: '0.18em',
        wordmark: '0.32em',
      },
      maxWidth: {
        content: '78rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(28, 26, 23, 0.04), 0 12px 32px -18px rgba(28, 26, 23, 0.25)',
        lift: '0 2px 4px rgba(28, 26, 23, 0.05), 0 24px 48px -24px rgba(28, 26, 23, 0.35)',
      },
      transitionTimingFunction: {
        silk: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};

export default config;
