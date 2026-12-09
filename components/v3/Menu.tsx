"use client";
import { motion } from "framer-motion";
import type { PackageItem, SiteContent } from "@/lib/types";
import Heading from "./Heading";
import Magnetic from "../v2/Magnetic";

/** Packages written like a café menu card. */
export default function Menu({ services }: { services: SiteContent["services"] }) {
  const s = services || {};
  const packages = (s.packages || []).filter(Boolean) as PackageItem[];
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
                {p.featured && (
                  <span className="absolute -top-7 right-0 rotate-[6deg] rounded-full bg-[rgb(var(--pista))] px-3 py-1 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-deep">
                    Most popular ✿
                  </span>
                )}
                <div className="flex items-baseline gap-3">
                  <h3 className="font-display text-2xl sm:text-3xl">{p.name}</h3>
                  <span aria-hidden className="mb-1 flex-1 border-b-2 border-dotted border-ink/20" />
                  <span className="font-display text-2xl text-accent sm:text-3xl">
                    {s.showRates !== false ? p.price : s.hiddenRatesLabel || "Enquire"}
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
              </motion.li>
            ))}
          </ul>
          {s.addOns && <p className="mt-12 border-t border-dashed border-ink/20 pt-6 text-center text-sm leading-relaxed text-muted">{s.addOns}</p>}
          <div className="mt-10 text-center">
            <Magnetic>
              <a href="#contact" className="btn-primary">Order your content ✿</a>
            </Magnetic>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
