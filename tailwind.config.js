/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,tsx}', './components/**/*.{js,jsx,tsx}', './src/**/*.{js,jsx,tsx}'],

  presets: [require('nativewind/preset')],
  theme: {
    extend: {},
  },
  plugins: [],
};
