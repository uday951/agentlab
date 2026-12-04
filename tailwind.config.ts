/** @type {import('tailwindcss').Config} */
// Token names are kept for compatibility across the app; values define the AgentLab burgundy/ivory/copper theme:
//   burgundy (text, dark surfaces) · ivory (canvas) · copper (accent) · signal (gold live highlight)
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        burgundy: { DEFAULT: '#5A1830', light: '#7A2848', dark: '#3A0D1C' },
        ivory: { DEFAULT: '#F6F0E8', dark: '#E8DFD0' },
        copper: { DEFAULT: '#B66A45', light: '#CC8560', dark: '#8B4E30' },
        signal: { DEFAULT: '#F0C27B', dark: '#D9A55A' },
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
        serif: ['Instrument Serif', 'serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(90,24,48,0.04), 0 8px 24px -12px rgba(90,24,48,0.12)',
        glow: '0 0 0 1px rgba(182,106,69,0.35), 0 12px 40px -8px rgba(182,106,69,0.55)',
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
