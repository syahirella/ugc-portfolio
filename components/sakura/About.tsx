"use client";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { SiteContent } from "@/lib/types";
import SmartImage from "../ui/SmartImage";
import { Blossom, Folio, Lines, Rise, Scribble, ease } from "./motion";

/** "The girl behind it all" — a scrapbook page with a polaroid that flips. */
export default function About({ about, name }: { about: SiteContent["about"]; name: string }) {
  const a = about || {};
  const [flipped, setFlipped] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const tilt = useTransform(scrollYProgress, [0, 0.5, 1], [-8, -3, 2]);
  const lift = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const paras = (a.bio || "").split(/\n\s*\n/).filter(Boolean);
  const facts = (a.facts || []).filter((f) => f?.label && f?.value) as { label: string; value: string }[];

  return (
    <section ref={ref} id="about" data-petals="0.5" data-folio="06" data-title="The girl behind it all" data-bg="#FFF8F3" className="relative overflow-hidden py-28 sm:py-40">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <Folio n="06">About</Folio>
        <h2 className="mt-6 font-skdisplay text-[clamp(3rem,8.5vw,7.8rem)] leading-[0.88] tracking-[-0.035em] text-sk-choco">
          <Lines text="The girl" /> <em className="text-sk-rose"><Lines text="behind it all" delay={0.12} /></em>
        </h2>

        <div className="mt-16 grid gap-16 lg:grid-cols-12 lg:gap-12">
          {/* scrapbook */}
          <div className="relative mx-auto w-full max-w-[460px] lg:col-span-5 lg:mx-0">
            <motion.div style={{ rotate: tilt, y: lift }} className="relative [perspective:1600px]">
              <button
                type="button"
                data-sk={flipped ? "Turn back" : "Turn over"}
                aria-pressed={flipped}
                aria-label={flipped ? "Turn the photo back over" : "Turn the photo over to read the note on the back"}
                onClick={() => setFlipped((f) => !f)}
                className="relative block w-full outline-none focus-visible:ring-2 focus-visible:ring-sk-rose"
              >
                <motion.span
                  animate={{ rotateY: flipped ? 180 : 0 }}
                  transition={{ duration: 1.1, ease }}
                  className="relative block [transform-style:preserve-3d]"
                >
                  {/* front */}
                  <span className="block bg-white p-4 pb-20 shadow-[0_40px_80px_-40px_rgba(80,56,45,0.6)] [backface-visibility:hidden]">
                    <span className="relative block aspect-[4/5] overflow-hidden bg-sk-paper">
                      {a.photo && <SmartImage src={a.photo} alt={a.photoAlt || `${name}, portrait`} fill sizes="(min-width:1024px) 420px, 90vw" className="object-cover object-top" />}
                    </span>
                    <span className="absolute bottom-6 left-0 right-0 text-center font-skhand text-[1.9rem] text-sk-choco">{a.photoCaption || "hello ♡"}</span>
                  </span>
                  {/* back */}
                  <span className="absolute inset-0 flex flex-col items-center justify-center bg-[#fbf4ec] p-10 text-center shadow-[0_40px_80px_-40px_rgba(80,56,45,0.6)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                    <span aria-hidden className="sk-paper absolute inset-0 opacity-70" />
                    <Blossom className="relative h-10 w-10" />
                    <span className="relative mt-6 whitespace-pre-line font-skhand text-[2rem] leading-tight text-sk-choco">{a.photoNote || "thank you for stopping by ♡"}</span>
                    <span className="relative mt-6 font-sksign text-5xl text-sk-rose">{name}</span>
                  </span>
                </motion.span>
              </button>
              {/* washi tape */}
              <span aria-hidden className="pointer-events-none absolute -top-4 left-1/2 h-9 w-36 -translate-x-1/2 rotate-[-3deg] bg-sk-sakura/80 shadow-sm [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]" />
            </motion.div>
            <p aria-hidden className="pointer-events-none mt-10 flex items-center justify-center gap-2 font-skhand text-xl text-sk-rose">
              <svg viewBox="0 0 40 20" className="h-4 w-8 -scale-x-100" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 14c10-10 24-12 34-4M30 4l6 6-8 3" strokeLinecap="round" /></svg>
              tap to turn me over
            </p>
            {/* pressed flower + ticket stub */}
            <Blossom className="pointer-events-none absolute -right-6 -top-10 hidden h-16 w-16 rotate-12 opacity-80 sm:block" />
            <motion.span
              aria-hidden
              initial={{ opacity: 0, x: 30, rotate: 10 }}
              whileInView={{ opacity: 1, x: 0, rotate: 6 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 0.5, ease }}
              className="pointer-events-none absolute -bottom-6 -left-6 hidden rounded-sm border border-dashed border-sk-rose/40 bg-sk-paper px-4 py-3 font-sksans text-[0.55rem] uppercase tracking-[0.3em] text-sk-rose shadow-md sm:block"
            >
              Admit one · Singapore
            </motion.span>
          </div>

          {/* words */}
          <div className="lg:col-span-6 lg:col-start-7">
            {a.heading && (
              <Rise>
                <p className="font-sksign text-[clamp(3rem,6vw,4.6rem)] leading-none text-sk-rose">{a.heading}</p>
                <Scribble d="M4 22 C 50 8, 120 30, 196 12" className="-mt-2 h-6 w-56 text-sk-dusty" />
              </Rise>
            )}
            <div className="mt-8 space-y-6">
              {paras.map((p, i) => (
                <Rise key={i} delay={0.1 + i * 0.08}>
                  <p className={i === 0 ? "font-skserif text-[1.55rem] leading-snug text-sk-choco first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-skdisplay first-letter:text-[4.4rem] first-letter:italic first-letter:leading-[0.8] first-letter:text-sk-rose" : "font-skserif text-[1.3rem] leading-relaxed text-sk-choco/80"}>{p}</p>
                </Rise>
              ))}
            </div>

            {facts.length > 0 && (
              <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-[20px] border border-sk-dusty/30 bg-sk-dusty/30">
                {facts.map((f, i) => (
                  <Rise key={f.label} delay={i * 0.07} className="bg-sk-ivory p-5 sm:p-6">
                    <dt className="font-sksans text-[0.56rem] uppercase tracking-[0.3em] text-sk-rose">{f.label}</dt>
                    <dd className="mt-2 font-skdisplay text-[1.25rem] italic leading-tight text-sk-choco">{f.value}</dd>
                  </Rise>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
