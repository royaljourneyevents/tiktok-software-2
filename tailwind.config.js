/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/renderer/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#32128F',
          secondary: '#5126B8',
          light: '#EEE9FA',
          bg: '#F7F7FB',
          text: '#171717',
          success: '#16A34A',
          warning: '#EAA329',
          error: '#DC2626',
        },
      },
    },
  },
  plugins: [],
};
