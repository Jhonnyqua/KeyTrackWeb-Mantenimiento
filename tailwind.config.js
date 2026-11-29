/**
 * Tailwind CSS configuration
 * -------------------------------------------------
 * Uses the Inter font family (imported in globals.css).
 * Scans all .js, .jsx, .ts, .tsx files under the
 * project to generate utilities.
 */
module.exports = {
  content: [
    "./pages/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        inter: ["Inter", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "6px",
      },
      colors: {
        primary: "#2563EB",
        "primary-hover": "#1D4ED8",
        secondary: "#F3F4F6",
        text: "#111827",
        "text-muted": "#6B7280",
        border: "#E5E7EB",
        background: "#FFFFFF",
      },
    },
  },
  plugins: [require('@tailwindcss/aspect-ratio')],
};
