/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF7F2',
        line: '#E9E2D8',
        sage: { DEFAULT: '#2F5D50', dark: '#244A40' },
        moss: '#4A7C6B',
        terra: { DEFAULT: '#C67D63', dark: '#B0674D' },
        ink: '#232A27',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      boxShadow: { soft: '0 2px 14px rgba(47,93,80,.08)' },
    },
  },
  plugins: [],
}
