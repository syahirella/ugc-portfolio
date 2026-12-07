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

export const fontVariables = [instrument.variable, hanken.variable, fraunces.variable, figtree.variable].join(" ");
