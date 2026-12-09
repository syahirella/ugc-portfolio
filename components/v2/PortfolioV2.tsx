"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PortfolioItem, SiteContent } from "@/lib/types";
import SectionHeading from "../ui/SectionHeading";
import VideoCard from "../sections/VideoCard";
import Tilt from "./Tilt";

export default function PortfolioV2({ portfolio }: { portfolio: SiteContent["portfolio"] }) {
  const items = useMemo(
    () => ((portfolio?.items || []).filter((i) => i && i.show !== false) as PortfolioItem[]),
    [portfolio?.items]
  );
  const types = useMemo(
    () => Array.from(new Set(items.map((i) => i.videoType?.trim()).filter(Boolean))) as string[],
    [items]
  );
  const [active, setActive] = useState<string>("All");
  const current = active !== "All" && !types.includes(active) ? "All" : active;
  const visible = current === "All" ? items : items.filter((i) => i.videoType?.trim() === current);

  return (
    <section id="work" className="section-y container-site" aria-labelledby="work-heading">
      <SectionHeading id="work-heading" index="01" label="Portfolio" heading={portfolio?.heading} intro={portfolio?.intro} />

      {portfolio?.showFilters !== false && types.length > 1 && (
        <div role="group" aria-label="Filter videos by type" className="no-scrollbar -mx-5 mb-10 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
          {["All", ...types].map((t) => {
            const on = t === current;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(t)}
                className="relative shrink-0 rounded-full border border-line px-5 py-2 text-sm transition-colors duration-300"
              >
                {on && (
                  <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-accent" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                <span className={`relative ${on ? "text-white" : "text-ink/75"}`}>{t}</span>
              </button>
            );
          })}
        </div>
      )}

      <motion.ul layout className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:gap-8">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((item, i) => (
            <motion.li
              key={`${items.indexOf(item)}-${item.video}`}
              layout
              initial={{ opacity: 0, y: 40, rotate: i % 2 ? 2 : -2 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, margin: "0px 0px -5% 0px" }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.8, delay: (i % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className={i % 3 === 1 ? "md:mt-16" : undefined}
            >
              <Tilt>
                <div data-cursor="Play" className="rounded-[22px] shadow-[0_24px_50px_-30px_rgb(var(--ink)/0.55)]">
                  <VideoCard item={item} />
                </div>
              </Tilt>
              <p className="mt-3 hidden font-display text-sm italic text-muted sm:block">
                No. {String(items.indexOf(item) + 1).padStart(2, "0")}
              </p>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {visible.length === 0 && <p className="text-muted">No videos yet — add some in the editor.</p>}
    </section>
  );
}
