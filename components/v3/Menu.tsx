"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PackageItem, SiteContent } from "@/lib/types";
import Heading from "./Heading";
import Magnetic from "../v2/Magnetic";

/** Packages written like a café menu card. Tap one to choose it, then book it in one tap. */
export default function Menu({ services }: { services: SiteContent["services"] }) {
  const s = services || {};
  const packages = (s.packages || []).filter(Boolean) as PackageItem[];
  const [chosen, setChosen] = useState<number | null>(null);
  const showPrice = s.showRates !== false;
  const pick = chosen !== null ? packages[chosen] : null;
  const book = () => {
    if (!pick) return;
    // The contact form fills in the message for them (see Contact.tsx).
    window.dispatchEvent(new CustomEvent("ugc:package", { detail: { name: pick.name, price: showPrice ? pick.price : "" } }));
  };
  return (
    <section id="services" aria-labelledby="services-heading" className="py-24 sm:py-32">
      <div className="container-site">
        <Heading id="services-heading" label="The menu" text={s.heading} className="mb-6 text-center" />
        {s.intro && <p className="mx-auto mb-14 max-w-xl text-center text-muted">{s.intro}</p>}
        <motion.div
          initial={{ opacity: 0, y: 50, rotate: -1.5 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="menu-card relative mx-auto max-w-3xl rounded-[36px] bg-white/80 px-6 py-12 shadow-[0_40px_80px_-40px_rgb(var(--ink)/0.45)] sm:px-14 sm:py-16"
        >
          <p aria-hidden className="mb-10 text-center font-display text-3xl italic text-accent">✿ collaboration menu ✿</p>
          <ul className="space-y-12">
            {packages.map((p, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: i % 2 ? 30 : -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="relative"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setChosen((c) => (c === i ? null : i))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setChosen((c) => (c === i ? null : i));
                    }
                  }}
                  aria-pressed={chosen === i}
                  data-cursor="Choose ♡"
                  className={`group block w-full cursor-pointer rounded-[26px] outline-none focus-visible:ring-2 focus-visible:ring-accent p-4 text-left transition-[background-color,box-shadow,transform] duration-500 sm:-mx-4 sm:w-[calc(100%+2rem)] sm:p-5 ${
                    chosen === i
                      ? "bg-soft/70 shadow-[0_0_0_2px_rgb(var(--accent)/0.55),0_20px_40px_-25px_rgb(var(--accent)/0.6)]"
                      : "hover:bg-soft/35 active:scale-[0.99]"
                  }`}
                >
                <AnimatePresence>
                  {chosen === i && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
                      animate={{ opacity: 1, scale: 1, rotate: -8 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      transition={{ type: "spring", stiffness: 300, damping: 16 }}
                      className="absolute -left-2 -top-4 z-10 rounded-full bg-accent px-3 py-1 text-[0.7rem] font-medium text-white shadow-md sm:-left-6"
                    >
                      chosen ♡
                    </motion.span>
                  )}
                </AnimatePresence>
                {p.featured && (
                  <span className="absolute -top-7 right-0 rotate-[6deg] rounded-full bg-[rgb(var(--pista))] px-3 py-1 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-deep">
                    Most popular ✿
                  </span>
                )}
                <div className="flex items-baseline gap-3">
                  <h3 className="font-display text-2xl sm:text-3xl">{p.name}</h3>
                  <span aria-hidden className="mb-1 flex-1 border-b-2 border-dotted border-ink/20" />
                  <span className="font-display text-2xl text-accent sm:text-3xl">
                    {showPrice ? p.price : s.hiddenRatesLabel || "Enquire"}
                  </span>
                </div>
                {p.description && <p className="mt-2 italic text-ink/70">{p.description}</p>}
                <ul className="mt-4 flex flex-wrap gap-2">
                  {(p.features || []).filter(Boolean).map((f, j) => (
                    <li key={j} className={`rounded-full px-3 py-1 text-sm ${j % 2 ? "bg-[rgb(var(--pista)/0.7)]" : "bg-soft/80"}`}>
                      {f}
                    </li>
                  ))}
                </ul>
                </div>
              </motion.li>
            ))}
          </ul>
          {s.addOns && <p className="mt-12 border-t border-dashed border-ink/20 pt-6 text-center text-sm leading-relaxed text-muted">{s.addOns}</p>}
          <div className="mt-10 text-center">
            {!pick && <p className="mb-4 text-sm italic text-muted">tap a package to choose it ✿</p>}
            <Magnetic>
              <a href="#contact" onClick={book} className="btn-primary">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={pick?.name || "none"}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                  >
                    {pick ? `Book ${pick.name} ✿` : "Order your content ✿"}
                  </motion.span>
                </AnimatePresence>
              </a>
            </Magnetic>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
