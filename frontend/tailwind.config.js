/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}"
  ],

  theme: {
    extend: {

      colors: {
        primary: "#0f172a",
        secondary: "#1e293b",
        accent: "#38bdf8",

        success: "#22c55e",
        warning: "#eab308",
        danger: "#ef4444"
      }

    },
  },

  plugins: [],
}