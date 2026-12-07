"use client";
import { tinaField } from "tinacms/dist/react";
import type { BrandItem, SiteContent } from "@/lib/types";

function Logo({ item, hidden }: { item: BrandItem; hidden?: boolean }) {
  return (
    <li
      className="flex h-16 shrink-0 items-center px-8 opacity-70 transition-opacity duration-300 hover:opacity-100 sm:px-12"
      aria-hidden={hidden || undefined}
      data-tina-field={hidden ? undefined : tinaField(item as never, "name")}
    >
      {item.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.logo} alt={hidden ? "" : item.name || "Brand logo"} loading="lazy" className="h-10 w-auto max-w-[170px] object-contain sm:h-12" />
      ) : (
        <span className="whitespace-nowrap font-display text-2xl italic sm:text-3xl">{item.name}</span>
      )}
    </li>
  );
}

export default function Brands({ brands }: { brands: SiteContent["brands"] }) {
  const items = (brands?.items || []).filter(Boolean) as BrandItem[];
  if (!items.length) return null;
  // Repeat the list so the scrolling strip never shows a gap.
  const loops = items.length < 6 ? 4 : 2;
  const sequence = Array.from({ length: loops }, () => items).flat();

  return (
    <section aria-label={brands?.heading || "Brands"} className="mt-20 border-y border-line py-8 sm:mt-28">
      {brands?.heading && (
        <p className="eyebrow container-site mb-5 text-center" data-tina-field={tinaField(brands, "heading")}>
          {brands.heading}
        </p>
      )}
      <div className="marquee relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <ul className="marquee-track flex w-max">
          {sequence.map((item, i) => (
            <Logo key={i} item={item} hidden={i >= items.length} />
          ))}
        </ul>
      </div>
    </section>
  );
}
