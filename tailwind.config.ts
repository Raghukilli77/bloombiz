import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        emerald: {
          deep: "#092D2A",
          DEFAULT: "#167C67",
          soft: "#1E9A81",
        },
        navy: "#101C2C",
        ivory: {
          DEFAULT: "#F6F4EC",
          dim: "#E9E5D8",
        },
        gold: {
          DEFAULT: "#C6A66A",
          deep: "#775F2D",
        },
        ink: "#13201F",
      },
      fontFamily: {
        display: ['"Newsreader"', "Georgia", "serif"],
        sans: ['"Hanken Grotesk"', "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-xl": ["clamp(2.75rem, 6.2vw, 5.5rem)", { lineHeight: "1.02", letterSpacing: "-0.025em" }],
        "display-lg": ["clamp(2.25rem, 4.4vw, 3.75rem)", { lineHeight: "1.06", letterSpacing: "-0.02em" }],
        "display-md": ["clamp(1.75rem, 3vw, 2.5rem)", { lineHeight: "1.12", letterSpacing: "-0.015em" }],
      },
      maxWidth: {
        shell: "78rem",
        prose: "38rem",
      },
      transitionTimingFunction: {
        bloom: "cubic-bezier(0.22, 0.8, 0.24, 1)",
      },
      keyframes: {
        "draw-line": {
          to: { strokeDashoffset: "0" },
        },
        "node-in": {
          from: { opacity: "0", transform: "scale(0.4)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(1)", opacity: "0.55" },
          "100%": { transform: "scale(2.6)", opacity: "0" },
        },
        "caret": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
      },
      animation: {
        "draw-line": "draw-line 1.6s cubic-bezier(0.22, 0.8, 0.24, 1) forwards",
        "node-in": "node-in 0.7s cubic-bezier(0.22, 0.8, 0.24, 1) both",
        "pulse-ring": "pulse-ring 3.2s ease-out infinite",
        caret: "caret 1.1s steps(1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
