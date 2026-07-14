/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--bg-dark))",
        foreground: "hsl(var(--text-primary))",
        primary: {
          cyan: "hsl(var(--primary-cyan))",
        },
        secondary: {
          purple: "hsl(var(--secondary-purple))",
        },
        accent: {
          pink: "hsl(var(--accent-pink))",
          emerald: "hsl(var(--accent-emerald))",
          gold: "hsl(var(--accent-gold))",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "sans-serif"],
        display: ["var(--font-display)", "Space Grotesk", "sans-serif"],
      },
    },
  },
  plugins: [],
}
