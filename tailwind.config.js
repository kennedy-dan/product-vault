// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#1A1A2E',
        accent: '#4ECDC4',
        danger: '#FF6B6B',
        warning: '#F39C12',
        surface: '#FFFFFF',
        background: '#F8F9FE',
      },
    },
  },
  plugins: [],
};
