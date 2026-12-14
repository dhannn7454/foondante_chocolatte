import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        cream: {
          50: "#FDFAF5",
          100: "#FAF4EA",
          200: "#F3E8D7",
          300: "#E9D8C0",
        },
        cocoa: {
          50: "#F7F1EC",
          100: "#EADDD2",
          200: "#D6BDA9",
          300: "#BC9578",
          400: "#9B6D4C",
          500: "#7A4E32",
          600: "#5E3A26",
          700: "#48291A",
          800: "#331C12",
          900: "#22120B",
        },
        caramel: {
          400: "#C89B6A",
          500: "#B07D4F",
          600: "#96663D",
        },
        sage: {
          500: "#7A8B6F",
          600: "#65755B",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 40px -18px rgba(72, 41, 26, 0.25)",
        card: "0 2px 20px -8px rgba(72, 41, 26, 0.18)",
        lift: "0 24px 60px -28px rgba(72, 41, 26, 0.45)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s ease-out both",
        "fade-in": "fade-in 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
