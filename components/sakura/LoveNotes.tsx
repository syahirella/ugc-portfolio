"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import type { SiteContent, TestimonialItem } from "@/lib/types";
import { Folio, Lines, ease } from "./motion";

/** Placeholder text from the editor template is never shown publicly. */
const isReal = (t?: TestimonialItem | null) => !!t?.quote?.trim() && !/\[(sample|client)/i.test(`${t.quote} ${t.name || ""} ${t.company || ""}`);

function Note({ t, i }: { t: TestimonialItem; i: number }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.li initial={{ opacity: 0, y: 40, rotate: i % 2 ? 3 : -3 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 1, delay: i * 0.1, ease }} className="[perspective:1200px]">
      <button type="button" data-sk="Open" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="relative block w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-sk-rose">
        <span className="relative block rounded-[6px] bg-sk-paper p-8 pt-16 shadow-[0_30px_60px_-34px_rgba(80,56,45,0.55)]">
          <motion.span aria-hidden animate={{ rotateX: open ? 180 : 0 }} transition={{ duration: 0.8, ease }} style={{ transformOrigin: "top" }} className="absolute inset-x-0 top-0 z-[2] h-16 [clip-path:polygon(0_0,100%_0,50%_100%)] bg-sk-sakura" />
          <span aria-hidden className="absolute left-1/2 top-11 z-[3] grid h-8 w-8 -translate-x-1/2 place-items-center rounded-full bg-sk-cherry font-skdisplay text-sm italic text-sk-ivory">S</span>
          <motion.span initial={false} animate={{ height: open ? "auto" : "4.6rem" }} className="block overflow-hidden">
            <span className="block font-skserif text-[1.3rem] italic leading-snug text-sk-choco">“{t.quote}”</span>
          </motion.span>
          <span className="mt-6 block font-sksans text-[0.6rem] uppercase tracking-[0.28em] text-sk-rose">
            {[t.name, t.role, t.company].filter(Boolean).join(" · ")}
          </span>
        </span>
      </button>
    </motion.li>
  );
}

/** Hidden unless real testimonials are switched on in the editor. */
export default function LoveNotes({ testimonials }: { testimonials: SiteContent["testimonials"] }) {
  const items = (testimonials?.items || []).filter(isReal) as TestimonialItem[];
  if (!testimonials?.enabled || !items.length) return null;
  return (
    <section data-petals="0.4" data-folio="08" data-title="Love notes" data-bg="#F5D5DF" className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-10">
        <Folio n="08">Love notes from brands</Folio>
        <h2 className="mt-6 font-skdisplay text-[clamp(2.8rem,7vw,6rem)] leading-[0.92] tracking-[-0.03em] text-sk-choco">
          <Lines text="Love notes" /> <em className="text-sk-rose"><Lines text="from brands" delay={0.12} /></em>
        </h2>
        <ul className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((t, i) => (
            <Note key={i} t={t} i={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
