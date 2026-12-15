/** @type {import('tailwindcss').Config} */
module.exports = {
  // `class` dipakai supaya skema warna bisa diganti manual lewat colorScheme.set()
  // dari NativeWind (bukan hanya mengikuti tema perangkat).
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx,ts,tsx}', './assets/**/*.css'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
        },
        income: {
          DEFAULT: '#16A34A',
          dark: '#4ADE80',
        },
        expense: {
          DEFAULT: '#DC2626',
          dark: '#F87171',
        },
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
