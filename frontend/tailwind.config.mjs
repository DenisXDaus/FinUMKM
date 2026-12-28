/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./context/**/*.{js,jsx}",
    "./data/**/*.{js,jsx}",
    "./utils/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#1E3A5F",
          navyDark: "#152B47",
          navySoft: "#E6EEF7",
          teal: "#0D9488",
          tealDark: "#0F766E",
          tealSoft: "#CCFBF1",
          canvas: "#F8FAFC",
          surface: "#FFFFFF",
        },
        clay: {
          bg: "#F8FAFC",
          bgWarm: "#F1F5F9",
          surface: "#FFFFFF",
          indigo: "#1E3A5F",
          indigoDark: "#152B47",
          indigoSoft: "#E6EEF7",
          mint: "#0D9488",
          mintDark: "#15803D",
          mintSoft: "#DCFCE7",
          coral: "#DC2626",
          coralDark: "#B91C1C",
          coralSoft: "#FEE2E2",
          amber: "#D97706",
          amberDark: "#B45309",
          amberSoft: "#FEF3C7",
          ink: "#0F172A",
          muted: "#475569",
        },
      },
      borderRadius: {
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};

export default config;
