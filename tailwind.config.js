/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F0F4F8',
          100: '#D9E2EC',
          200: '#BCCCDC',
          600: '#334E68',
          700: '#243B53',
          800: '#102A43',
          900: '#0A1C2E',
        },
        amber: {
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
        surface: '#F4F7FA',
        slateink: '#1E293B',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Outfit"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(16, 42, 67, 0.08)',
        elevated: '0 12px 32px -4px rgba(16, 42, 67, 0.14)',
      },
    },
  },
  plugins: [],
};
