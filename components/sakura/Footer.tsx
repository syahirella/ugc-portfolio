"use client";
import type { SiteContent } from "@/lib/types";
import { goTo } from "../luxe/Smooth";
import { gust } from "./Petals";
import { Blossom } from "./motion";

export default function Footer({ site }: { site: SiteContent }) {
  const name = site.hero?.name || "Syahirella";
  const c = site.contact || {};
  return (
    <footer data-petals="0.8" data-bg="#50382D" className="relative overflow-hidden pb-10 pt-24 text-sk-ivory">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <p className="text-center font-skhand text-2xl text-sk-sakura">{site.footer?.tagline || "Created with intention, shared with love."}</p>
        <p aria-hidden className="mt-6 select-none text-center font-skdisplay text-[clamp(4rem,17vw,16rem)] italic leading-[0.85] tracking-[-0.04em] text-sk-ivory/95">
          {name}
        </p>
        <div className="mt-14 flex flex-col items-center justify-between gap-6 border-t border-sk-ivory/15 pt-8 font-sksans text-[0.6rem] uppercase tracking-[0.3em] text-sk-ivory/60 sm:flex-row">
          <span className="flex items-center gap-2">
            <Blossom className="h-4 w-4" /> The Sakura Edit · Singapore · © {new Date().getFullYear()}
          </span>
          <span className="flex gap-6">
            {c.instagram && (
              <a href={c.instagram} target="_blank" rel="noreferrer" className="hover:text-sk-sakura">
                Instagram
              </a>
            )}
            {c.tiktok && (
              <a href={c.tiktok} target="_blank" rel="noreferrer" className="hover:text-sk-sakura">
                TikTok
              </a>
            )}
            {c.email && (
              <a href={`mailto:${c.email}`} className="hover:text-sk-sakura">
                Email
              </a>
            )}
          </span>
          <button
            type="button"
            onClick={() => {
              gust();
              goTo("top");
            }}
            className="hover:text-sk-sakura"
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
