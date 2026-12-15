/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  // The toggle in src/contexts/ThemeContext.jsx writes data-theme="dark" on <html>,
  // so dark: variants must follow that attribute instead of the OS preference.
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        brand: {
          cobalt: "#0e71b8",
          "cobalt-dark": "#0a5a94",
          amber: "#f7b724",
          ink: "#141b33",
        },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', "sans-serif"],
        display: ['"Space Grotesk"', "sans-serif"],
        mono: ['"IBM Plex Mono"', "monospace"],
      },
      boxShadow: {
        // Tokens live in src/styles/styles.css so shadows can follow the active theme.
        card: "var(--shadow-card)",
        raised: "var(--shadow-raised)",
      },
    },
  },
  plugins: [],
};
