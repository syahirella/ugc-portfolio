"use client";
import { motion } from "framer-motion";
import type { SiteContent } from "@/lib/types";
import SmartImage from "../ui/SmartImage";
import Reveal from "../ui/Reveal";
import Heading from "./Heading";

const pills = ["bg-soft", "bg-[rgb(var(--pista))]", "bg-[rgb(var(--butter))]", "bg-[rgb(var(--berry)/0.3)]"];

/** About me as a taped polaroid and pastel fact pills. */
export default function Polaroid({ about }: { about: SiteContent["about"] }) {
  const a = about || {};
  const paragraphs = (a.bio || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const facts = (a.facts || []).filter(Boolean);
  return (
    <section id="about" aria-labelledby="about-heading" className="bg-[rgb(var(--pista)/0.45)] py-24 sm:py-32">
      <div className="container-site grid items-center gap-14 md:grid-cols-12">
        <motion.figure
          initial={{ opacity: 0, rotate: -12, y: 40 }}
          whileInView={{ opacity: 1, rotate: -4, y: 0 }}
          whileHover={{ rotate: 0, scale: 1.02 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 90, damping: 14 }}
          className="relative mx-auto w-full max-w-[380px] rounded-[6px] bg-white p-4 pb-16 shadow-[0_30px_60px_-30px_rgb(var(--ink)/0.5)] md:col-span-5"
        >
          <span aria-hidden className="absolute -top-4 left-1/2 h-8 w-28 -translate-x-1/2 rotate-[-3deg] bg-[rgb(var(--berry)/0.45)] backdrop-blur-sm" />
          <div className="relative aspect-[4/5] overflow-hidden bg-soft">
            {a.photo && <SmartImage src={a.photo} alt={a.photoAlt || ""} fill sizes="380px" className="object-cover" />}
          </div>
          <figcaption className="absolute inset-x-0 bottom-4 text-center font-display text-2xl italic text-accent">{a.photoCaption || "hi, it’s me ✿"}</figcaption>
        </motion.figure>
        <div className="md:col-span-7">
          <Heading id="about-heading" label="About me" text={a.heading} />
          <Reveal delay={0.1}>
            <div className="mt-7 max-w-xl space-y-5 text-[1.06rem] leading-relaxed text-ink/80">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </Reveal>
          {facts.length > 0 && (
            <ul className="mt-9 flex max-w-xl flex-wrap gap-3">
              {facts.map((f, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, y: 14, rotate: i % 2 ? 3 : -3 }}
                  whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                  whileHover={{ y: -4, rotate: i % 2 ? 2 : -2 }}
                  viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 200, damping: 15, delay: i * 0.06 }}
                  className={`rounded-2xl px-4 py-3 ${pills[i % pills.length]}`}
                >
                  <span className="block text-[0.65rem] font-medium uppercase tracking-[0.16em] text-ink/60">{f?.label}</span>
                  <span className="text-[0.95rem]">{f?.value}</span>
                </motion.li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
