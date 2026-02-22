module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        /* Surfaces */
        background: "#F7F7F5",     // main page background
        surface: "#FFFFFF",        // cards / floating player
        surfaceMuted: "#F2F2EF",   // subtle section backgrounds

        /* Text */
        textPrimary: "#1F1F1F",
        textSecondary: "#6B6B6B",
        textMuted: "#9A9A9A",

        /* Accent */
        accent: "#E8C1C8",
        accentHover: "#D9A6AE",

        /* Borders */
        borderSubtle: "#E5E5E3",
      },
    },
  },
  plugins: [],
}
