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
          cream: 'rgb(var(--bg-cream-rgb) / <alpha-value>)',
          ivory: 'rgb(var(--bg-cream-rgb) / <alpha-value>)',
          gold: '#C6A15B',
          'gold-light': '#DEC084',
          'gold-dark': '#8A6320',
          muted: '#5E463F'
        }
      },
      fontFamily: {
        display: ['Montserrat', 'sans-serif'],
        sans: ['"Segoe UI"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif']
      },
      borderRadius: {
        card: 'var(--radius-card)',
        control: 'var(--radius-control)',
        pill: 'var(--radius-pill)'
      },
      fontSize: {
        xs: ['var(--text-xs)', { lineHeight: '1.5' }],
        sm: ['var(--text-sm)', { lineHeight: '1.6' }],
        base: ['var(--text-base)', { lineHeight: '1.6' }],
        lg: ['var(--text-lg)', { lineHeight: '1.45' }],
        xl: ['var(--text-xl)', { lineHeight: '1.35' }],
        '2xl': ['var(--text-2xl)', { lineHeight: '1.25' }],
        '3xl': ['var(--text-3xl)', { lineHeight: '1.2' }],
        '4xl': ['var(--text-4xl)', { lineHeight: '1.15' }],
        '5xl': ['var(--text-5xl)', { lineHeight: '1.1' }]
      }
    }
  },
  plugins: []
};
