/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50: "#faf7ec",
          100: "#f5edd4",
          200: "#ead9a8",
          300: "#d4b56a",
          400: "#c4a04a",
          500: "#a67c1d",
          600: "#8a6618",
          700: "#7d6618",
          800: "#544411",
          900: "#362c0b",
        },
        cloud: {
          dusk: "#2c4558",
          deep: "#3d5a73",
          mist: "#5a7d95",
        },
      },
    },
  },
  plugins: [],
};
