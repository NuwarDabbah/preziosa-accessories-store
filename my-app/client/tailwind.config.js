/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          cream:    "#E7D9C8",
          sand:     "#E2CBAF",
          pearl:    "#F7F1E7",
          blush:    "#E9A8A5",
          gold:     "#D19F6D",
          goldDark: "#B88D62",
          text:     "#3A2A1E",
        },
      },
    },
  },
  plugins: [],
};
