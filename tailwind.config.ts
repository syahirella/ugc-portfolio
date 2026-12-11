import type { Config } from "tailwindcss";

// Colours come from CSS variables that you can change in the editor (Look & feel).
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--bg) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        accent: "rgb(var(--accent) / <alpha-value>)",
        soft: "rgb(var(--soft) / <alpha-value>)",
        deep: "rgb(var(--deep) / <alpha-value>)",
        muted: "rgb(var(--ink) / 0.62)",
        line: "rgb(var(--ink) / 0.14)",
        surface: "rgb(var(--ink) / 0.045)",
        // "/luxe" page palette
        lx: {
          ivory: "#F8F4EF",
          cream: "#F2EAE1",
          linen: "#E8DCCF",
          blush: "#F1DFDF",
          rose: "#DDB5B8",
          mauve: "#B3868B",
          mocha: "#7B5E52",
          espresso: "#2D2320",
          gold: "#B59A74",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        lxserif: ["var(--lx-serif)", "Georgia", "serif"],
        lxscript: ["var(--lx-script)", "cursive"],
        lxsans: ["var(--lx-sans)", "system-ui", "sans-serif"],
      },
      letterSpacing: { eyebrow: "0.18em" },
      transitionTimingFunction: { soft: "cubic-bezier(0.22, 1, 0.36, 1)" },
      maxWidth: { site: "1240px" },
    },
  },
  plugins: [],
};
export default config;
