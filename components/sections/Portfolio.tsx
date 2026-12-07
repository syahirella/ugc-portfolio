"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { tinaField } from "tinacms/dist/react";
import type { PortfolioItem, SiteContent } from "@/lib/types";
import SectionHeading from "../ui/SectionHeading";
import VideoCard from "./VideoCard";

export default function Portfolio({ portfolio }: { portfolio: SiteContent["portfolio"] }) {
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
      <SectionHeading
          id="work-heading"
          index="01"
          label="Portfolio"
          heading={portfolio?.heading}
          intro={portfolio?.intro}
          headingField={portfolio ? tinaField(portfolio, "heading") : undefined}
          introField={portfolio ? tinaField(portfolio, "intro") : undefined}
        />

      {portfolio?.showFilters !== false && types.length > 1 && (
        <div role="group" aria-label="Filter videos by type" className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
          {["All", ...types].map((t) => {
            const on = t === current;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(t)}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-all duration-300 ease-soft ${
                  on ? "border-ink bg-ink text-bg" : "border-line text-ink/75 hover:border-ink hover:text-ink"
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>
      )}

      <motion.ul layout className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:gap-7">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((item, i) => (
            <motion.li
              key={`${items.indexOf(item)}-${item.video}`}
              layout
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -5% 0px" }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className={i % 3 === 1 ? "md:mt-12" : undefined}
            >
              <VideoCard item={item} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {visible.length === 0 && <p className="text-muted">No videos yet — add some in the editor.</p>}
    </section>
  );
}
