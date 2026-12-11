"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { SiteContent } from "@/lib/types";
import { Caps, Lines, Rise, Spark, Tape, ease } from "./ui";

export default function About({ about }: { about: SiteContent["about"] }) {
  const a = about || {};
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [70, -70]);
  const rot = useTransform(scrollYProgress, [0, 1], [-6, 2]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-30, 50]);
  const paras = (a.bio || "").split(/\n+/).filter(Boolean);
  const facts = (a.facts || []).filter((f) => f?.label && f?.value);

  return (
    <section id="about" ref={ref} className="relative overflow-hidden bg-lx-blush/60 py-28 sm:py-36">
      <div aria-hidden className="absolute -right-24 top-24 font-lxscript text-[22vw] leading-none text-white/50">hello</div>
      <div className="relative mx-auto grid max-w-[1240px] items-center gap-20 px-6 sm:px-10 lg:grid-cols-12">
        <div className="relative mx-auto w-full max-w-[420px] lg:col-span-5">
          <motion.figure
            style={{ y, rotate: rot }}
            initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
            whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.4, ease }}
            className="relative bg-white p-4 pb-20 shadow-[0_40px_70px_-35px_rgba(70,40,40,0.55)]"
          >
            {a.photo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={a.photo} alt={a.photoAlt || ""} loading="lazy" className="aspect-[4/5] w-full object-cover" />
            )}
            <figcaption className="absolute bottom-5 left-0 right-0 text-center font-lxscript text-[2rem] text-lx-mocha">{a.photoCaption || "hello ♡"}</figcaption>
          </motion.figure>
          <Tape className="-top-3 left-8 z-[2] rotate-[-8deg]" />
          <Tape className="-top-2 right-8 z-[2] rotate-[10deg] !bg-lx-linen/90" />
          <motion.div style={{ y: y2 }} className="absolute -bottom-8 -right-6 z-[3] rotate-[8deg] rounded-sm bg-lx-ivory px-5 py-4 shadow-lg sm:-right-12">
            <p className="whitespace-pre-line font-lxserif text-lg italic leading-snug text-lx-espresso/80">{a.photoNote?.split("\n")[0] || "thank you for stopping by ♡"}</p>
          </motion.div>
          <Spark className="lx-twinkle absolute -left-6 top-1/3 h-6 w-6 text-lx-gold" />
        </div>

        <div className="lg:col-span-7">
          <Rise>
            <Caps className="text-lx-mocha">About</Caps>
          </Rise>
          <h2 className="mt-5 font-lxserif text-[clamp(2.8rem,6.5vw,5.2rem)] font-light leading-[1] text-lx-espresso">
            <Lines text={a.heading || "Hello"} />
          </h2>
          <div className="mt-8 space-y-5">
            {paras.map((p, i) => (
              <Rise key={i} delay={0.1 * i}>
                <p className={`font-lxserif text-[1.35rem] font-light leading-relaxed text-lx-espresso/85 ${i === 0 ? "first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-lxscript first-letter:text-[4.6rem] first-letter:leading-[0.8] first-letter:text-lx-mauve" : ""}`}>
                  {p}
                </p>
              </Rise>
            ))}
          </div>
          {facts.length > 0 && (
            <dl className="mt-12 border-t border-lx-espresso/15">
              {facts.map((f, i) => (
                <Rise key={i} delay={0.08 * i} y={14}>
                  <div className="flex items-baseline gap-4 border-b border-lx-espresso/15 py-4">
                    <dt className="shrink-0 font-lxsans text-[0.64rem] uppercase tracking-[0.3em] text-lx-mocha">{f!.label}</dt>
                    <span aria-hidden className="flex-1 translate-y-[-3px] border-b border-dotted border-lx-mocha/40" />
                    <dd className="text-right font-lxserif text-xl italic text-lx-espresso">{f!.value}</dd>
                  </div>
                </Rise>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}
