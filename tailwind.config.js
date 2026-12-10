/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        choc: {
          dark: '#351A16',
          cocoa: '#4A241E',
          rich: '#633A2B',
          cream: '#FFF8EF',
          ivory: '#F7EFE4',
          gold: '#C6A15B',
          'gold-light': '#DEC084',
          'gold-dark': '#A6823F',
          muted: '#6B534B'
        }
      },
      fontFamily: {
        display: ['Montserrat', 'sans-serif'],
        sans: ['"Segoe UI"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif']
      }
    }
  },
  plugins: []
};
