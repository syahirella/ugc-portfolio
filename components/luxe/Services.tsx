"use client";
import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import type { PackageItem, SiteContent } from "@/lib/types";
import { goTo } from "./Smooth";
import { Caps, Lines, Rise, Spark } from "./ui";

function Card({ p, i, showRates, hiddenLabel, chosen, onChoose }: { p: PackageItem; i: number; showRates: boolean; hiddenLabel: string; chosen: boolean; onChoose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [6, -6]), { stiffness: 150, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-6, 6]), { stiffness: 150, damping: 18 });
  const sheen = useTransform(mx, [0, 1], ["-60%", "160%"]);
  const feats = (p.features || []).filter(Boolean) as string[];
  return (
    <Rise delay={i * 0.12} className="[perspective:1200px]">
      <motion.div
        ref={ref}
        style={{ rotateX: rx, rotateY: ry }}
        onPointerMove={(e) => {
          const r = ref.current?.getBoundingClientRect();
          if (!r || e.pointerType !== "mouse") return;
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
        className={`relative flex h-full flex-col overflow-hidden bg-lx-ivory p-3 shadow-[0_30px_60px_-35px_rgba(70,40,40,0.5)] transition-shadow duration-500 ${chosen ? "ring-1 ring-lx-mauve" : ""}`}
      >
        <motion.span aria-hidden style={{ left: sheen }} className="pointer-events-none absolute -top-1/2 h-[200%] w-1/3 rotate-12 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        <div className="relative flex h-full flex-col border border-lx-gold/50 p-8 text-center outline outline-1 outline-offset-[-7px] outline-lx-gold/30 sm:p-10">
          {p.featured && (
            <span className="absolute -right-1 -top-1 grid h-[74px] w-[74px] rotate-[14deg] place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#c99ba0,#9b6a70)] font-lxscript text-3xl text-lx-ivory shadow-[0_6px_14px_rgba(90,40,50,0.4),inset_0_-3px_6px_rgba(0,0,0,0.2),inset_0_2px_4px_rgba(255,255,255,0.35)]">
              S
            </span>
          )}
          <Caps className="text-lx-mocha">{p.featured ? "Most loved" : `No. ${String(i + 1).padStart(2, "0")}`}</Caps>
          <h3 className="mt-5 font-lxserif text-[2rem] font-light leading-tight text-lx-espresso">{p.name}</h3>
          <div className="mx-auto my-6 flex items-center gap-3 text-lx-gold">
            <span className="h-px w-10 bg-current" />
            <Spark className="h-3 w-3" />
            <span className="h-px w-10 bg-current" />
          </div>
          <p className="font-lxserif text-[3.4rem] font-light leading-none text-lx-espresso">{showRates ? p.price : hiddenLabel}</p>
          {showRates && p.priceNote && <p className="mt-2 font-lxserif italic text-lx-mocha">{p.priceNote}</p>}
          {p.description && <p className="mx-auto mt-6 max-w-[18rem] font-lxserif text-lg italic leading-snug text-lx-espresso/75">{p.description}</p>}
          <ul className="mt-8 space-y-3 text-left">
            {feats.map((f) => (
              <li key={f} className="flex gap-3 font-lxsans text-[0.88rem] font-light leading-snug text-lx-espresso/85">
                <Spark className="mt-1 h-2.5 w-2.5 shrink-0 text-lx-mauve" />
                {f}
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-10">
          <button
            type="button"
            onClick={onChoose}
            className={`group relative mt-auto overflow-hidden rounded-full border border-lx-espresso px-6 py-3.5 font-lxsans text-[0.64rem] uppercase tracking-[0.3em] transition-colors w-full duration-500 ${chosen ? "bg-lx-espresso text-lx-ivory" : "text-lx-espresso hover:text-lx-ivory"}`}
          >
            <span className="absolute inset-0 translate-y-full bg-lx-espresso transition-transform duration-500 ease-soft group-hover:translate-y-0" />
            <span className="relative">{chosen ? "Reserved ♡" : "Reserve this edit"}</span>
          </button>
          </div>
        </div>
      </motion.div>
    </Rise>
  );
}

export default function Services({ services }: { services: SiteContent["services"] }) {
  const s = services || {};
  const pkgs = (s.packages || []).filter((p) => p?.name) as PackageItem[];
  const [chosen, setChosen] = useState(-1);
  const showRates = s.showRates !== false;
  const heading = s.heading || "Let's create together";
  const words = heading.split(" ");
  const last = words.length > 1 ? words.pop()! : "";

  return (
    <section id="services" className="relative bg-lx-cream py-28 sm:py-36">
      <div className="mx-auto max-w-[1240px] px-6 sm:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <Rise>
            <Caps className="text-lx-mocha">The Menu</Caps>
          </Rise>
          <h2 className="mt-5 font-lxserif text-[clamp(2.8rem,7vw,5.6rem)] font-light leading-[1] text-lx-espresso">
            <Lines text={words.join(" ")} />{" "}
            {last && (
              <span className="font-lxscript text-lx-mauve">
                <Lines text={last} delay={0.2} />
              </span>
            )}
          </h2>
          {s.intro && (
            <Rise delay={0.15}>
              <p className="mt-6 font-lxserif text-xl font-light italic text-lx-espresso/75">{s.intro}</p>
            </Rise>
          )}
        </div>
        <div className="mt-16 grid gap-8 lg:grid-cols-3">
          {pkgs.map((p, i) => (
            <Card
              key={i}
              p={p}
              i={i}
              showRates={showRates}
              hiddenLabel={s.hiddenRatesLabel || "On request"}
              chosen={chosen === i}
              onChoose={() => {
                setChosen(i);
                window.dispatchEvent(new CustomEvent("ugc:package", { detail: { name: p.name, price: showRates ? p.price : undefined } }));
                setTimeout(() => goTo("contact"), 250);
              }}
            />
          ))}
        </div>
        {s.addOns && (
          <Rise>
            <p className="mx-auto mt-14 max-w-3xl text-center font-lxserif text-lg italic leading-relaxed text-lx-espresso/70">{s.addOns}</p>
          </Rise>
        )}
      </div>
    </section>
  );
}
