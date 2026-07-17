/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#14161C",
        brand: "#E8382B",
        "brand-deep": "#C22A1F",
        accent: "#1B93A6",
        bg: "#F1F1EC",
        border: "#E1E1DC",
        dark: "#14161C",
        mid: "#4B5159",
        soft: "#6B7178",
        muted: "#9A9FA5",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Archivo", "Inter", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      borderRadius: {
        xl2: "0.5rem",
      },
    },
  },
  plugins: [],
};
