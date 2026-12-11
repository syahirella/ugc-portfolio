"use client";
import { motion } from "framer-motion";
import type { SiteContent } from "@/lib/types";
import { Folio, Lines, ease } from "./motion";

const icons = [
  // authenticity: a heart
  "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z",
  // aesthetics: an eye / lens
  "M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  // strategy: a compass star
  "M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2Z",
  // personal touch: a blossom
  "M12 12c-2-3-2-7 0-9 2 2 2 6 0 9Zm0 0c3-2 7-2 9 0-2 2-6 2-9 0Zm0 0c2 3 2 7 0 9-2-2-2-6 0-9Zm0 0c-3 2-7 2-9 0 2-2 6-2 9 0Z",
];

export default function Difference({ sakura }: { sakura: SiteContent["sakura"] }) {
  const pillars = (sakura?.pillars || []).filter((p) => p?.title) as { title: string; text?: string }[];
  if (!pillars.length) return null;
  return (
    <section data-petals="0.35" data-folio="07" data-title="The Syahirella Difference" data-bg="#50382D" className="relative overflow-hidden py-28 text-sk-ivory sm:py-40">
      <div aria-hidden className="pointer-events-none absolute -left-40 bottom-0 h-[520px] w-[520px] rounded-full bg-sk-rose/30 blur-[140px]" />
      <div className="relative mx-auto max-w-[1320px] px-5 sm:px-10">
        <Folio n="07" light>
          The Syahirella Difference
        </Folio>
        <h2 className="mt-6 max-w-5xl font-skdisplay text-[clamp(2.8rem,7.5vw,6.8rem)] leading-[0.92] tracking-[-0.03em]">
          <Lines text={sakura?.differenceHeading || "More than just pretty content."} />
        </h2>
        <ol className="mt-20 grid gap-px overflow-hidden rounded-[28px] border border-sk-ivory/12 bg-sk-ivory/12 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p, i) => (
            <motion.li
              key={p.title}
              initial={{ opacity: 0, clipPath: "inset(100% 0 0 0)" }}
              whileInView={{ opacity: 1, clipPath: "inset(0% 0 0 0)" }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 1.1, delay: i * 0.12, ease }}
              className="group relative flex min-h-[340px] flex-col bg-sk-choco p-8 transition-colors duration-700 hover:bg-[#5d4236] sm:p-10"
            >
              <span className="font-skdisplay text-[0.95rem] italic text-sk-sakura/70">{String(i + 1).padStart(2, "0")}</span>
              <svg viewBox="0 0 24 24" className="mt-10 h-10 w-10 text-sk-sakura transition-transform duration-700 group-hover:rotate-[20deg] group-hover:scale-110" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round">
                <path d={icons[i % icons.length]} />
              </svg>
              <h3 className="mt-auto pt-10 font-skdisplay text-[1.9rem] italic leading-tight">{p.title}</h3>
              {p.text && <p className="mt-3 font-skserif text-[1.15rem] leading-snug text-sk-ivory/70">{p.text}</p>}
              <span aria-hidden className="absolute bottom-0 left-0 h-[2px] w-0 bg-sk-sakura transition-all duration-700 group-hover:w-full" />
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
