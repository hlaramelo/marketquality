import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        terminal: {
          bg: "#0a0e17",
          panel: "#0f1520",
          border: "#1a2332",
          "border-light": "#243044",
          green: "#00e676",
          red: "#ff1744",
          amber: "#ffab00",
          blue: "#448aff",
          cyan: "#00e5ff",
          muted: "#4a5568",
          text: "#e2e8f0",
          "text-dim": "#718096",
        },
      },
      fontFamily: {
        mono: ["GeistMono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      animation: {
        ticker: "ticker 60s linear infinite",
        pulse: "pulse 2s ease-in-out infinite",
      },
      keyframes: {
        ticker: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
