import { Instrument_Serif, Hanken_Grotesk, Fraunces, Figtree } from "next/font/google";

// Pairing 1 — "Editorial"
export const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});
export const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });

// Pairing 2 — "Soft modern" (only downloaded by visitors when selected)
export const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "opsz"],
  variable: "--font-fraunces",
  display: "swap",
  preload: false,
});
export const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap", preload: false });

export const baseFontVariables = [instrument.variable, hanken.variable, fraunces.variable, figtree.variable].join(" ");

// ───────── Fonts you can pick in the editor (Look & feel → Fonts) ─────────
// Each one is only downloaded by visitors if it's actually selected.
import {
  Playfair_Display, Cormorant_Garamond, DM_Serif_Display, Bodoni_Moda, Italiana,
  Great_Vibes, Parisienne, Allura, Dancing_Script, Sacramento, Pinyon_Script, Caveat,
  DM_Sans, Quicksand, Nunito, Poppins, Jost, Outfit,
} from "next/font/google";

const playfair = Playfair_Display({ subsets: ["latin"], display: "swap", preload: false, style: ["normal", "italic"], weight: ["500"], variable: "--f-playfair" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], display: "swap", preload: false, style: ["normal", "italic"], weight: ["500"], variable: "--f-cormorant" });
const dmserif = DM_Serif_Display({ subsets: ["latin"], display: "swap", preload: false, style: ["normal", "italic"], weight: "400", variable: "--f-dmserif" });
const bodoni = Bodoni_Moda({ subsets: ["latin"], display: "swap", preload: false, style: ["normal", "italic"], variable: "--f-bodoni" });
const italiana = Italiana({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--f-italiana" });
const greatvibes = Great_Vibes({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--f-greatvibes" });
const parisienne = Parisienne({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--f-parisienne" });
const allura = Allura({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--f-allura" });
const dancing = Dancing_Script({ subsets: ["latin"], display: "swap", preload: false, weight: ["600"], variable: "--f-dancing" });
const sacramento = Sacramento({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--f-sacramento" });
const pinyon = Pinyon_Script({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--f-pinyon" });
const caveat = Caveat({ subsets: ["latin"], display: "swap", preload: false, weight: ["600"], variable: "--f-caveat" });
const dmsans = DM_Sans({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-dmsans" });
const quicksand = Quicksand({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-quicksand" });
const nunito = Nunito({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-nunito" });
const poppins = Poppins({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "500", "600"], variable: "--f-poppins" });
const jost = Jost({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-jost" });
const outfit = Outfit({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-outfit" });

export const pickableFontVariables = [
  playfair, cormorant, dmserif, bodoni, italiana, greatvibes, parisienne, allura, dancing, sacramento, pinyon, caveat,
  dmsans, quicksand, nunito, poppins, jost, outfit,
].map((f) => f.variable).join(" ");
export const fontVariables = `${baseFontVariables} ${pickableFontVariables}`;
