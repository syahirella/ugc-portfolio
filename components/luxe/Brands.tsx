"use client";
import type { SiteContent } from "@/lib/types";
import { Caps, Spark } from "./ui";

/** Brand logos drifting past, softly desaturated until you hover. */
export default function Brands({ brands }: { brands: SiteContent["brands"] }) {
  const items = (brands?.items || []).filter((b) => b?.logo || b?.name);
  if (!items.length) return null;
  const row = [...items, ...items];
  return (
    <section aria-label={brands?.heading || "Brands"} className="relative border-y border-lx-espresso/10 bg-lx-ivory py-14">
      <div className="mb-10 flex items-center justify-center gap-4">
        <span className="h-px w-10 bg-lx-mocha/40" />
        <Caps className="text-lx-mocha">{brands?.heading || "Brands I've worked with"}</Caps>
        <span className="h-px w-10 bg-lx-mocha/40" />
      </div>
      <div className="group relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <ul className="lx-marquee flex w-max items-center gap-16 group-hover:[animation-play-state:paused] sm:gap-24">
          {row.map((b, i) => (
            <li key={i} aria-hidden={i >= items.length} className="flex shrink-0 items-center gap-16 sm:gap-24">
              {b!.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={b!.logo} alt={b!.name || ""} loading="lazy" className="h-9 w-auto max-w-[140px] object-contain opacity-55 grayscale transition duration-500 hover:opacity-100 hover:grayscale-0 sm:h-11" />
              ) : (
                <span className="font-lxserif text-2xl italic text-lx-mocha">{b!.name}</span>
              )}
              <Spark className="h-2.5 w-2.5 text-lx-rose" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
