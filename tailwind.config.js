/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        lavender: {
          primary: '#B69AD8',
          light: '#E6D9F5',
          soft: '#F4EEFB',
          mist: '#FAF6FF',
        },
        brand: {
          bg: '#FFFBFF',
          accent: '#76529C',
          accentDark: '#5B3D7B',
          text: '#39313F',
          muted: '#6E6278',
          border: '#E7DCF3',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        lavender: '0 12px 32px -8px rgba(118, 82, 156, 0.16)',
        card: '0 8px 24px -6px rgba(182, 154, 216, 0.22)',
        soft: '0 4px 16px -4px rgba(57, 49, 63, 0.08)',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
    },
  },
  plugins: [],
};
