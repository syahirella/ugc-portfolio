// The fonts offered in the editor for the main (pastel) page.
// `css` is the font's CSS variable; `italic` says whether it has a real italic;
// `scale` evens out fonts that look smaller or bigger at the same size.

export type FontChoice = { label: string; css: string; italic: boolean; scale?: number };

export const NAME_FONTS: Record<string, FontChoice> = {
  playfair: { label: "Elegant italic: Playfair Display (current)", css: "--f-playfair", italic: true },
  cormorant: { label: "Delicate serif italic: Cormorant Garamond", css: "--f-cormorant", italic: true, scale: 1.08 },
  dmserif: { label: "Soft bold serif italic: DM Serif Display", css: "--f-dmserif", italic: true },
  bodoni: { label: "Fashion magazine italic: Bodoni Moda", css: "--f-bodoni", italic: true },
  italiana: { label: "Minimal & airy: Italiana", css: "--f-italiana", italic: false, scale: 0.92 },
  greatvibes: { label: "Handwritten: flowing calligraphy (Great Vibes)", css: "--f-greatvibes", italic: false, scale: 1.12 },
  parisienne: { label: "Handwritten: Parisian script (Parisienne)", css: "--f-parisienne", italic: false, scale: 1.0 },
  allura: { label: "Handwritten: elegant signature (Allura)", css: "--f-allura", italic: false, scale: 1.15 },
  pinyon: { label: "Handwritten: classic wedding script (Pinyon Script)", css: "--f-pinyon", italic: false, scale: 0.95 },
  sacramento: { label: "Handwritten: thin & dreamy (Sacramento)", css: "--f-sacramento", italic: false, scale: 1.15 },
  dancing: { label: "Handwritten: playful & bouncy (Dancing Script)", css: "--f-dancing", italic: false },
  caveat: { label: "Handwritten: casual marker (Caveat)", css: "--f-caveat", italic: false, scale: 1.1 },
};

export const HEADING_FONTS: Record<string, FontChoice> = {
  fraunces: { label: "Soft rounded serif: Fraunces (current)", css: "--font-fraunces", italic: true },
  playfair: { label: "Elegant serif: Playfair Display", css: "--f-playfair", italic: true },
  cormorant: { label: "Delicate serif: Cormorant Garamond", css: "--f-cormorant", italic: true, scale: 1.1 },
  dmserif: { label: "Soft bold serif: DM Serif Display", css: "--f-dmserif", italic: true },
  instrument: { label: "Editorial serif: Instrument Serif", css: "--font-instrument", italic: true, scale: 1.05 },
  bodoni: { label: "Fashion magazine: Bodoni Moda", css: "--f-bodoni", italic: true },
  italiana: { label: "Minimal & airy: Italiana", css: "--f-italiana", italic: false },
  dancing: { label: "Handwritten: playful & bouncy (Dancing Script)", css: "--f-dancing", italic: false },
  caveat: { label: "Handwritten: casual marker (Caveat)", css: "--f-caveat", italic: false, scale: 1.1 },
};

export const BODY_FONTS: Record<string, FontChoice> = {
  figtree: { label: "Friendly & clean: Figtree (current)", css: "--font-figtree", italic: true },
  dmsans: { label: "Modern & neat: DM Sans", css: "--f-dmsans", italic: true },
  quicksand: { label: "Soft & rounded: Quicksand", css: "--f-quicksand", italic: false },
  nunito: { label: "Cute & rounded: Nunito", css: "--f-nunito", italic: true },
  poppins: { label: "Bold & geometric: Poppins", css: "--f-poppins", italic: false },
  jost: { label: "Chic & minimal: Jost", css: "--f-jost", italic: true },
  outfit: { label: "Fresh & airy: Outfit", css: "--f-outfit", italic: false },
};

export const DEFAULT_FONTS = { nameFont: "playfair", headingFont: "fraunces", bodyFont: "figtree" };

export const pick = (list: Record<string, FontChoice>, key: string | null | undefined, fallback: string) =>
  list[key || ""] || list[fallback];

export const options = (list: Record<string, FontChoice>) => Object.entries(list).map(([value, f]) => ({ value, label: f.label }));
