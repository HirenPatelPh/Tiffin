/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#E85D24',
          50: '#FFF1EA',
          100: '#FFD9C4',
          200: '#FFB390',
          500: '#E85D24',
          600: '#CC4A14',
          700: '#A53B0F',
        },
        secondary: '#1A1A2E',
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
        surface: '#FFF8F2',
        ink: '#1A1A2E',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 6px 24px -8px rgba(26,26,46,0.15)',
      },
    },
  },
  plugins: [],
};
