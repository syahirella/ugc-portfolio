"use client";
import { motion } from "framer-motion";
import type { SiteContent, StatItem } from "@/lib/types";
import { CountUp } from "../sections/Stats";
import Heading from "./Heading";

const looks = [
  "bg-soft text-ink",
  "bg-[rgb(var(--pista))] text-deep",
  "bg-accent text-white",
  "bg-[rgb(var(--butter))] text-ink",
];

/** Results as floating pastel bubbles. */
export default function Bubbles({ stats }: { stats: SiteContent["stats"] }) {
  const items = (stats?.items || []).filter(Boolean) as StatItem[];
  if (!items.length) return null;
  return (
    <section aria-labelledby="stats-heading" className="relative overflow-hidden py-24 sm:py-32">
      <div className="container-site">
        <Heading id="stats-heading" label="Results" text={stats?.heading} className="mb-4 text-center" />
        <p aria-hidden className="mb-12 text-center text-sm italic text-muted">psst… give the bubbles a squish ✿</p>
        <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-5 sm:gap-8 lg:grid-cols-4">
          {items.map((s, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, scale: 0.6 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 140, damping: 14, delay: i * 0.1 }}
            >
              <motion.div
                drag
                dragSnapToOrigin
                dragElastic={0.35}
                dragTransition={{ bounceStiffness: 260, bounceDamping: 12 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
                whileDrag={{ scale: 1.08, rotate: i % 2 ? 6 : -6, cursor: "grabbing" }}
                data-cursor="Drag me"
                className="cursor-grab touch-pan-y"
              >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4 + i, repeat: Infinity, ease: "easeInOut" }}
                className={`grid aspect-square select-none place-content-center rounded-full p-5 text-center shadow-[0_20px_40px_-25px_rgb(var(--ink)/0.45)] ${looks[i % looks.length]}`}
              >
                <p className="font-display text-4xl leading-none sm:text-6xl">
                  <CountUp value={s.value || ""} />
                </p>
                <p className="mx-auto mt-2 max-w-[13ch] text-xs leading-snug sm:text-sm">{s.label}</p>
              </motion.div>
              </motion.div>
              {s.note && <p className="mt-3 text-center text-xs text-muted">{s.note}</p>}
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
