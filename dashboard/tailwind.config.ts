import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0c0b0a",
        surface: "#161412",
        raised: "#1e1b18",
        line: "#2a2622",
        ink: "#f3ece4",
        muted: "#9a9188",
        accent: "#e8a87c",
        "accent-dim": "#c48458",
        danger: "#e07a6a",
      },
      fontFamily: {
        sans: ["var(--font-geist)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "ui-serif", "Georgia", "serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        md: "0.55rem",
        lg: "0.9rem",
      },
      keyframes: {
        rise: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "none" },
        },
        fade: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
      },
      animation: {
        rise: "rise 0.55s cubic-bezier(0.22, 1, 0.36, 1) both",
        fade: "fade 0.4s ease both",
      },
    },
  },
  plugins: [],
};

export default config;
