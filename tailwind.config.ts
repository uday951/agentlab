/** @type {import('tailwindcss').Config} */
// Token names are kept for compatibility across the app; values define the "Signal" theme:
//   burgundy → ink (text, dark surfaces) · ivory → paper (canvas) · copper → violet accent · signal → lime live highlight
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        burgundy: { DEFAULT: '#16131F', light: '#2B2640', dark: '#0C0A14' },
        ivory: { DEFAULT: '#F6F5F1', dark: '#E9E7E0' },
        copper: { DEFAULT: '#7C5CFF', light: '#9B83FF', dark: '#5B3DF0' },
        signal: { DEFAULT: '#C6F36B', dark: '#9BCB3C' },
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
        serif: ['Instrument Serif', 'serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(22,19,31,0.04), 0 8px 24px -12px rgba(22,19,31,0.12)',
        glow: '0 0 0 1px rgba(124,92,255,0.35), 0 12px 40px -8px rgba(124,92,255,0.55)',
      },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
      },
      animation: {
        marquee: 'marquee 40s linear infinite',
      },
    },
  },
  plugins: [],
};
