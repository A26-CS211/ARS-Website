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
          blue: "#0062ff",
          "blue-dark": "#004cca",
          amber: "#f59e0b",
          ink: "#0f172a",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "sans-serif"],
        display: ['"Space Grotesk"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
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
