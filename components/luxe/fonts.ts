import { Cormorant_Garamond, Pinyon_Script, Jost } from "next/font/google";

// Fonts for the /luxe page only.
const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--lx-serif",
  display: "swap",
});
const script = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--lx-script", display: "swap" });
const sans = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--lx-sans", display: "swap" });

export const luxeFonts = `${serif.variable} ${script.variable} ${sans.variable}`;
