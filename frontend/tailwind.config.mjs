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
        clay: {
          bg: "#F4F6FB",
          bgWarm: "#F7F5FA",
          surface: "#FFFFFF",
          indigo: "#6C63FF",
          indigoDark: "#534AE8",
          indigoSoft: "#ECEBFF",
          mint: "#22C55E",
          mintDark: "#16A34A",
          mintSoft: "#E7F9EE",
          coral: "#F43F5E",
          coralDark: "#E11D48",
          coralSoft: "#FFE9EE",
          amber: "#F59E0B",
          amberDark: "#D97706",
          amberSoft: "#FEF3C7",
          ink: "#1E2238",
          muted: "#646B8A",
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
