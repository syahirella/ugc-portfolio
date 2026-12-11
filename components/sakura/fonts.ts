import { Bodoni_Moda, Cormorant_Garamond, Jost, Mrs_Saint_Delafield, Caveat } from "next/font/google";

// Fonts for The Sakura Edit (/sakura) only.
const display = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--sk-display", display: "swap" });
const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"], variable: "--sk-serif", display: "swap" });
const sans = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--sk-sans", display: "swap" });
const sign = Mrs_Saint_Delafield({ subsets: ["latin"], weight: "400", variable: "--sk-sign", display: "swap" });
const hand = Caveat({ subsets: ["latin"], weight: ["400", "500"], variable: "--sk-hand", display: "swap" });

export const sakuraFonts = [display, serif, sans, sign, hand].map((f) => f.variable).join(" ");
