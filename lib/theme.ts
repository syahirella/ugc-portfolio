import type { SiteContent } from "./types";

export const DEFAULT_THEME = {
  accentColor: "#B0643F",
  backgroundColor: "#F3EDE3",
  textColor: "#231E19",
  softColor: "#F0D5CB",
  deepColor: "#4A2B2A",
  fontPairing: "editorial",
};

/** "#B0643F" → "176 100 63" (the format Tailwind's opacity helpers need). */
export function hexToRgbChannels(hex: string | null | undefined, fallback: string): string {
  const clean = (hex || "").trim().replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return hexToRgbChannels(fallback, "#000000");
  const n = parseInt(full, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

export function themeVars(theme: SiteContent["theme"]): Record<string, string> {
  return {
    "--accent": hexToRgbChannels(theme?.accentColor, DEFAULT_THEME.accentColor),
    "--bg": hexToRgbChannels(theme?.backgroundColor, DEFAULT_THEME.backgroundColor),
    "--ink": hexToRgbChannels(theme?.textColor, DEFAULT_THEME.textColor),
    "--soft": hexToRgbChannels(theme?.softColor, DEFAULT_THEME.softColor),
    "--deep": hexToRgbChannels(theme?.deepColor, DEFAULT_THEME.deepColor),
  };
}

export function fontPairing(theme: SiteContent["theme"]): "editorial" | "soft" {
  return theme?.fontPairing === "soft" ? "soft" : "editorial";
}
