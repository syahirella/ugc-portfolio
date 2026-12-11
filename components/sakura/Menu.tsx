"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PackageItem, SiteContent } from "@/lib/types";
import { goTo } from "../luxe/Smooth";
import { gust } from "./Petals";
import { chime } from "./Sound";
import { Blossom, Folio, Lines, Rise, ease } from "./motion";

type Cat = "influencer" | "ugc";

function pick(detail: { name: string; price?: string; category: Cat }) {
  window.dispatchEvent(new CustomEvent("ugc:package", { detail }));
  chime();
  gust();
  goTo("contact");
}

function Dish({ p, i, rates, hidden }: { p: PackageItem; i: number; rates: boolean; hidden: string }) {
  const features = (p.features || []).filter(Boolean) as string[];
  return (
    <motion.li
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.8, delay: i * 0.1, ease }}
      className={`group relative flex flex-col rounded-[28px] border p-8 transition-[transform,box-shadow] duration-700 hover:-translate-y-1.5 sm:p-10 ${p.featured ? "border-sk-rose/40 bg-white shadow-[0_40px_80px_-46px_rgba(114,47,55,0.6)]" : "border-sk-dusty/30 bg-sk-ivory/70 hover:shadow-[0_40px_80px_-50px_rgba(114,47,55,0.5)]"}`}
    >
      {p.featured && (
        <span className="absolute -top-3 left-8 flex items-center gap-1.5 rounded-full bg-sk-cherry px-3 py-1.5 font-sksans text-[0.52rem] uppercase tracking-[0.26em] text-sk-ivory">
          <Blossom className="h-3 w-3" petal="#F5D5DF" heart="#FFF8F3" /> Most loved
        </span>
      )}
      <p className="font-skdisplay text-[0.95rem] italic text-sk-rose">No. {String(i + 1).padStart(2, "0")}</p>
      <h3 className="mt-4 font-skdisplay text-[2.1rem] italic leading-[1.05] text-sk-choco">{p.name}</h3>
      <div className="mt-4 flex items-baseline gap-3">
        <span className="font-sksans text-[0.55rem] uppercase tracking-[0.28em] text-sk-choco/50">{p.category === "ugc" ? "UGC" : "Posted on my channels"}</span>
        <span aria-hidden className="mb-1 flex-1 border-b border-dotted border-sk-choco/30" />
        <span className="font-skdisplay text-[1.9rem] leading-none text-sk-cherry">{rates && p.price ? p.price : hidden}</span>
      </div>
      {p.priceNote && rates && <p className="mt-1 text-right font-sksans text-[0.6rem] uppercase tracking-[0.2em] text-sk-choco/50">{p.priceNote}</p>}
      {p.description && <p className="mt-5 font-skserif text-[1.2rem] leading-snug text-sk-choco/80">{p.description}</p>}
      {features.length > 0 && (
        <ul className="mt-6 space-y-2.5">
          {features.map((f) => (
            <li key={f} className="flex gap-3 font-skserif text-[1.08rem] leading-snug text-sk-choco">
              <span aria-hidden className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rotate-45 bg-sk-dusty" />
              {f}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto pt-9">
        <button
          type="button"
          data-sk="Choose"
          onClick={() => pick({ name: p.name || "a package", price: rates ? p.price || undefined : undefined, category: "influencer" })}
          className={`sk-btn w-full ${p.featured ? "sk-btn-dark" : ""}`}
        >
          Choose {p.name?.replace(/^The /, "")}
        </button>
      </div>
    </motion.li>
  );
}

/** A boutique menu: posted (influencer) packages vs. custom UGC. */
export default function Menu({ services, sakura }: { services: SiteContent["services"]; sakura: SiteContent["sakura"] }) {
  const s = services || {};
  const all = (s.packages || []).filter((p) => p?.name) as PackageItem[];
  const inf = all.filter((p) => (p.category || "influencer") === "influencer");
  const ugc = all.filter((p) => p.category === "ugc");
  const [tab, setTab] = useState<Cat>("influencer");
  const rates = s.showRates !== false;
  const hidden = s.hiddenRatesLabel || "On request";
  const topics = (sakura?.ugcTopics || []).filter(Boolean) as string[];
  const tabs: { id: Cat; label: string; sub: string }[] = [
    { id: "influencer", label: "Influencer collaborations", sub: "Posted on my channels" },
    { id: "ugc", label: "UGC content", sub: "For your brand's channels" },
  ];

  return (
    <section id="menu" data-petals="0.45" data-folio="09" data-title="The collaboration menu" data-bg="#FFF8F3" className="relative py-28 sm:py-40">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-10">
        <div className="text-center">
          <Folio n="09" className="justify-center">
            Ways to work together
          </Folio>
          <h2 className="mt-6 font-skdisplay text-[clamp(2.8rem,7.5vw,6.6rem)] leading-[0.92] tracking-[-0.03em] text-sk-choco">
            <Lines text="The collaboration" /> <em className="text-sk-rose"><Lines text="menu" delay={0.12} /></em>
          </h2>
          {s.intro && (
            <Rise delay={0.2}>
              <p className="mx-auto mt-6 max-w-xl font-skserif text-[1.3rem] italic leading-snug text-sk-choco/70">{s.intro}</p>
            </Rise>
          )}
        </div>

        <div role="tablist" aria-label="Collaboration type" className="relative mx-auto mt-14 grid max-w-2xl grid-cols-2 rounded-full border border-sk-dusty/35 bg-white/60 p-1.5 backdrop-blur">
          {tabs.map((t) => (
            <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} data-sk="Explore" onClick={() => setTab(t.id)} className="relative z-[1] rounded-full px-3 py-3 text-center sm:px-6">
              {tab === t.id && <motion.span layoutId="sk-tab" transition={{ type: "spring", stiffness: 260, damping: 30 }} className="absolute inset-0 -z-[1] rounded-full bg-sk-cherry" />}
              <span className={`block font-skdisplay text-[1.02rem] italic leading-tight transition-colors sm:text-[1.25rem] ${tab === t.id ? "text-sk-ivory" : "text-sk-choco"}`}>{t.label}</span>
              <span className={`mt-0.5 block font-sksans text-[0.5rem] uppercase tracking-[0.22em] transition-colors sm:text-[0.55rem] ${tab === t.id ? "text-sk-sakura" : "text-sk-choco/50"}`}>{t.sub}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {tab === "influencer" ? (
            <motion.div key="inf" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              {sakura?.influencerIntro && <p className="mx-auto mt-8 max-w-xl text-center font-skserif text-[1.2rem] leading-snug text-sk-choco/75">{sakura.influencerIntro}</p>}
              <ul className="mt-14 grid gap-8 lg:grid-cols-3">
                {inf.map((p, i) => (
                  <Dish key={p.name} p={p} i={i} rates={rates} hidden={hidden} />
                ))}
              </ul>
            </motion.div>
          ) : (
            <motion.div key="ugc" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              {sakura?.ugcIntro && <p className="mx-auto mt-8 max-w-xl text-center font-skserif text-[1.2rem] leading-snug text-sk-choco/75">{sakura.ugcIntro}</p>}
              {ugc.length > 0 && (
                <ul className="mt-14 grid gap-8 lg:grid-cols-3">
                  {ugc.map((p, i) => (
                    <Dish key={p.name} p={p} i={i} rates={rates} hidden={hidden} />
                  ))}
                </ul>
              )}
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="relative mx-auto mt-14 max-w-3xl overflow-hidden rounded-[32px] bg-sk-cherry p-8 text-sk-ivory sm:p-14">
                <Blossom className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 opacity-20" petal="#F5D5DF" heart="#FFF8F3" />
                <p className="font-sksans text-[0.6rem] uppercase tracking-[0.34em] text-sk-sakura">Custom UGC enquiry</p>
                <h3 className="mt-4 font-skdisplay text-[clamp(2rem,4.6vw,3.2rem)] italic leading-[1]">Tailored to your campaign.</h3>
                <p className="mt-5 max-w-lg font-skserif text-[1.2rem] leading-snug text-sk-ivory/80">UGC is quoted individually, based on what you need. Tell me about these and I&rsquo;ll come back with a proposal:</p>
                {topics.length > 0 && (
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {topics.map((t) => (
                      <li key={t} className="rounded-full border border-sk-sakura/40 px-4 py-2 font-sksans text-[0.62rem] uppercase tracking-[0.2em] text-sk-sakura">
                        {t}
                      </li>
                    ))}
                  </ul>
                )}
                <button type="button" data-sk="Enquire" onClick={() => pick({ name: "a custom UGC package", category: "ugc" })} className="sk-btn sk-btn-light mt-10">
                  Request a custom quote
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {s.addOns && (
          <Rise className="mx-auto mt-16 max-w-3xl border-t border-sk-dusty/30 pt-8 text-center">
            <p className="font-sksans text-[0.58rem] uppercase tracking-[0.3em] text-sk-rose">Good to know</p>
            <p className="mt-3 font-skserif text-[1.12rem] italic leading-relaxed text-sk-choco/70">{s.addOns}</p>
          </Rise>
        )}
      </div>
    </section>
  );
}
