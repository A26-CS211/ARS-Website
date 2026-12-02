/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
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
        card: "0 8px 32px -12px rgba(15, 23, 42, .12)",
      },
    },
  },
  plugins: [],
};
