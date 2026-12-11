/** @type {import('tailwindcss').Config} */
module.exports = {
  // Required for NativeWind web — 'media' throws when colorScheme is set manually.
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: {
          electric: '#3048FF',
          soft: '#4A5FFF',
          deep: '#2438D6',
          secondary: '#6F83FF',
          light: '#EEF1FF',
          muted: '#AEB9F8',
          yellow: '#FFD52F',
          navy: '#101A3A',
        },
        primary: {
          50: '#EEF1FF',
          100: '#DCE1FF',
          200: '#B8C2FF',
          300: '#8F9EFF',
          400: '#6F83FF',
          500: '#3048FF',
          600: '#2438D6',
          700: '#1B2BA8',
          800: '#14207A',
          900: '#101A3A',
        },
        secondary: {
          50: '#FFF9E0',
          100: '#FFF0B3',
          200: '#FFE680',
          300: '#FFD52F',
          400: '#F5C400',
          500: '#FFD52F',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          muted: '#EEF1FF',
          card: '#FFFFFF',
          elevated: '#FFFFFF',
        },
        ink: {
          DEFAULT: '#101A3A',
          secondary: '#3A4670',
          muted: '#AEB9F8',
          inverse: '#FFFFFF',
        },
        border: {
          DEFAULT: '#DCE1FF',
          strong: '#101A3A',
        },
        success: '#20B887',
        error: '#E65353',
      },
      borderRadius: {
        card: '18px',
        button: '999px',
        input: '14px',
        pill: '999px',
      },
      fontFamily: {
        sans: ['Poppins_400Regular'],
        medium: ['Poppins_500Medium'],
        semibold: ['Poppins_600SemiBold'],
        bold: ['Poppins_700Bold'],
      },
    },
  },
  plugins: [],
};
