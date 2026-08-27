/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,tsx}', './components/**/*.{js,jsx,tsx}', './src/**/*.{js,jsx,tsx}'],

  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        poppins: ['Poppins_400Regular'],
        poppinsBold: ['Poppins_700Bold'],
        poppinsSemiBold: ['Poppins_600SemiBold'],
        roboto: ['Roboto_400Regular'],
        robotoMedium: ['Roboto_500Medium'],
      },
    },
  },
  plugins: [],
};
