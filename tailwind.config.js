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
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        xs: ['13.5px', { lineHeight: '19px' }],
        sm: ['15.25px', { lineHeight: '21px' }],
        base: ['17px', { lineHeight: '25px' }],
        lg: ['18.75px', { lineHeight: '28px' }],
        xl: ['20.5px', { lineHeight: '28px' }],
        '2xl': ['24px', { lineHeight: '32px' }],
        '3xl': ['29.25px', { lineHeight: '36px' }],
        '4xl': ['34.5px', { lineHeight: '40px' }],
        '5xl': ['45px', { lineHeight: '1.08' }],
        '6xl': ['55.5px', { lineHeight: '1.05' }],
        '7xl': ['66px', { lineHeight: '1' }],
        '8xl': ['87px', { lineHeight: '1' }],
        '9xl': ['115px', { lineHeight: '1' }],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(16, 42, 67, 0.08)',
        elevated: '0 12px 32px -4px rgba(16, 42, 67, 0.14)',
      },
    },
  },
  plugins: [],
};
