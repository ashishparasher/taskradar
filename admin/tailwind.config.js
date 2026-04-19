/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        dark: '#0f0e17',
        primary: '#e94560',
        secondary: '#16213e',
        accent: '#4ecca3',
      },
    },
  },
  plugins: [],
};
