"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import type { BrandItem, PortfolioItem, SiteContent } from "@/lib/types";
import SmartImage from "../ui/SmartImage";
import { usePlayer } from "./Player";
import { Folio, Lines, Rise, norm } from "./motion";

/** Brand credits: a drifting line of names, then an editorial credits grid. Brands with a video on the site show a preview and open it. */
export default function Brands({ brands, items }: { brands: SiteContent["brands"]; items: PortfolioItem[] }) {
  const list = (brands?.items || []).filter((b) => b?.logo || b?.name) as BrandItem[];
  const open = usePlayer();
  const [hover, setHover] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 24 });
  const sy = useSpring(y, { stiffness: 200, damping: 24 });
  const box = useRef<HTMLDivElement>(null);
  if (!list.length) return null;
  const campaign = (b: BrandItem) => items.findIndex((it) => norm(it.brand) && norm(it.brand) === norm(b.name));
  const names = list.map((b) => b.name).filter(Boolean) as string[];
  const hi = hover !== null ? campaign(list[hover]) : -1;

  return (
    <section id="brands" data-petals="0.45" data-folio="02" data-title="Brand credits" data-bg="#FFF8F3" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Folio n="02">Brand credits</Folio>
            <h2 className="mt-6 font-skdisplay text-[clamp(2.4rem,5.6vw,5.4rem)] leading-[0.98] tracking-[-0.02em] text-sk-choco">
              <Lines text="A few brands that" /> <em className="text-sk-rose"><Lines text="trusted" delay={0.2} /></em> <Lines text="my creative vision." delay={0.3} />
            </h2>
          </div>
          <Rise className="lg:col-span-4" delay={0.2}>
            <p className="font-skserif text-xl italic leading-snug text-sk-choco/75">
              {brands?.heading || "Brands I've worked with"} — across fashion, beauty, lifestyle and travel. <span className="not-italic text-sk-rose">Hover a name with a ▸ to preview the campaign.</span>
            </p>
          </Rise>
        </div>
      </div>

      {/* drifting names */}
      <div aria-hidden className="relative mt-16 overflow-hidden border-y border-sk-choco/10 py-5 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <div className="sk-marquee flex w-max items-center gap-10 whitespace-nowrap">
          {[...names, ...names].map((n, i) => (
            <span key={i} className="flex items-center gap-10 font-skdisplay text-[clamp(1.8rem,3.6vw,3.2rem)] italic">
              <span className={i % 2 ? "text-transparent [-webkit-text-stroke:1px_#A65D72]" : "text-sk-choco/85"}>{n}</span>
              <span className="text-[0.5em] not-italic text-sk-dusty">✿</span>
            </span>
          ))}
        </div>
      </div>

      {/* credits grid */}
      <div
        ref={box}
        className="relative mx-auto mt-16 max-w-[1440px] px-5 sm:px-10"
        onPointerMove={(e) => {
          const r = box.current?.getBoundingClientRect();
          if (!r) return;
          x.set(e.clientX - r.left);
          y.set(e.clientY - r.top);
        }}
      >
        <ul className="grid grid-cols-3 border-l border-t border-sk-choco/12 sm:grid-cols-4 lg:grid-cols-7">
          {list.map((b, i) => {
            const c = campaign(b);
            const Tag = c >= 0 ? "button" : "div";
            return (
              <Rise as="li" key={i} delay={(i % 7) * 0.05} y={14} className="border-b border-r border-sk-choco/12">
                <Tag
                  {...(c >= 0
                    ? {
                        type: "button" as const,
                        onClick: (e: React.MouseEvent<HTMLElement>) => open(c, e.currentTarget),
                        "data-sk": "View",
                        "aria-label": `Watch the ${b.name} campaign`,
                      }
                    : {})}
                  onPointerEnter={(e: React.PointerEvent) => e.pointerType === "mouse" && setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  className={`group relative flex aspect-[4/3] w-full flex-col items-center justify-center px-4 transition-colors duration-500 ${hover === i ? "bg-sk-sakura/45" : "bg-transparent"}`}
                >
                  {b.logo ? (
                    <span className="relative h-[42%] w-[78%]">
                      <SmartImage src={b.logo} alt={b.name || ""} fill sizes="160px" className="object-contain opacity-60 grayscale transition duration-500 group-hover:scale-[1.04] group-hover:opacity-100 group-hover:grayscale-0" />
                    </span>
                  ) : (
                    <span className="font-skdisplay text-xl italic text-sk-choco">{b.name}</span>
                  )}
                  {c >= 0 && <span className="absolute bottom-2.5 font-sksans text-[0.5rem] uppercase tracking-[0.28em] text-sk-rose sm:bottom-3">▸ campaign</span>}
                </Tag>
              </Rise>
            );
          })}
        </ul>

        {/* floating campaign preview (desktop) */}
        <AnimatePresence>
          {hi >= 0 && items[hi] && (
            <motion.div
              key={hi}
              aria-hidden
              style={{ left: sx, top: sy }}
              initial={{ opacity: 0, scale: 0.6, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: 4 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.4 }}
              className="pointer-events-none absolute z-[5] -ml-[90px] -mt-[350px] hidden w-[180px] overflow-hidden rounded-[14px] border-[5px] border-sk-ivory bg-sk-choco shadow-[0_30px_60px_-20px_rgba(80,56,45,0.6)] md:block"
            >
              <div className="relative aspect-[9/16]">
                {items[hi].poster && <SmartImage src={items[hi].poster!} alt="" fill sizes="180px" className="object-cover" />}
                {items[hi].video && <video src={items[hi].video!} muted autoPlay loop playsInline className="absolute inset-0 h-full w-full object-cover" />}
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 font-skserif text-sm italic leading-tight text-white">{items[hi].title}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
