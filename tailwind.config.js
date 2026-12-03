/** Warna & tipografi mengikuti desain Figma ReWali (merah marun + latar lavender terang). */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        maroon: { 50: '#fdf2f2', 100: '#fde4e4', 200: '#fbcfcf', 300: '#f3a3a3', 400: '#e06a6a', 500: '#c23a3a', 600: '#9b1c1c', 700: '#7f0f12', 800: '#6a0b10', 900: '#4a070b' },
        ink: { DEFAULT: '#1b1f3b', soft: '#4a5070', mute: '#8a90a8' },
        surface: { DEFAULT: '#f7f4fc', card: '#ffffff', tint: '#f1eefb', line: '#e7e3f2' },
        eco: { 50: '#ecfdf3', 100: '#d1fae0', 600: '#0f8f4f', 700: '#0b6f3d' },
        gold: { 50: '#fff8e6', 100: '#fdecb8', 600: '#b97a05' },
      },
      fontFamily: { sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 1px 2px rgba(60,40,90,.06), 0 6px 18px rgba(60,40,90,.06)', pop: '0 12px 40px rgba(60,20,40,.18)' },
      borderRadius: { xl2: '1.25rem' },
    },
  },
  plugins: [],
};
