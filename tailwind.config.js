/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Noto Sans Georgian"', 'sans-serif'],
        serif: ['"Noto Serif Georgian"', 'serif'],
      },
      colors: {
        cream: {
          50: '#F7F3E6',
          100: '#EDE8D0',
          200: '#E3DDC2',
        },
        gold: {
          200: '#EBDDBE',
          300: '#DCC696',
          400: '#C9A96B',
          500: '#B08D4F',
        },
        sage: {
          100: '#EEF1EA',
          300: '#C3CCBB',
          500: '#8A9682',
        },
        grey: {
          200: '#E4E2DE',
          400: '#A8A49C',
        },
        charcoal: {
          800: '#3B3733',
          900: '#2B2825',
        },
      },
    },
  },
  plugins: [],
};
