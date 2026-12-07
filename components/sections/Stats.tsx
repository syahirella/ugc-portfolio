"use client";
import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { tinaField } from "tinacms/dist/react";
import type { SiteContent, StatItem } from "@/lib/types";
import Reveal from "../ui/Reveal";

/** Counts up to numbers like "2.4M", "4.8%", "120+" when they scroll into view. */
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const match = value.match(/^(\D*)([\d,]*\.?\d+)(.*)$/);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!match || reduce || !inView) {
      setDisplay(value);
      return;
    }
    const [, prefix, num, suffix] = match;
    const target = parseFloat(num.replace(/,/g, ""));
    const decimals = (num.split(".")[1] || "").length;
    const useCommas = num.includes(",");
    const controls = animate(0, target, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (n) => {
        const fixed = n.toFixed(decimals);
        const out = useCommas ? Number(fixed).toLocaleString("en-US", { minimumFractionDigits: decimals }) : fixed;
        setDisplay(`${prefix}${out}${suffix}`);
      },
    });
    return () => controls.stop();
  }, [inView, value, reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden>{display}</span>
    </span>
  );
}

export default function Stats({ stats }: { stats: SiteContent["stats"] }) {
  const items = (stats?.items || []).filter(Boolean) as StatItem[];
  if (!items.length) return null;
  return (
    <section aria-label={stats?.heading || "Results"} className="bg-ink text-bg">
      <div className="container-site section-y">
        <Reveal>
          <p className="eyebrow mb-4 flex items-center gap-3 !text-bg/60">
            <span className="text-accent">02</span>
            <span className="h-px w-8 bg-bg/25" aria-hidden />
            Results
          </p>
          {stats?.heading && (
            <h2 className="mb-14 max-w-2xl font-display text-[2.6rem] leading-[1.02] sm:text-6xl" data-tina-field={tinaField(stats, "heading")}>
              {stats.heading}
            </h2>
          )}
        </Reveal>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {items.map((s, i) => (
            <Reveal as="li" key={i} delay={i * 0.08} className="border-t border-bg/20 pt-6">
              <p className="font-display text-[3.4rem] leading-none text-bg sm:text-7xl" data-tina-field={tinaField(s as never, "value")}>
                <CountUp value={s.value || ""} />
              </p>
              <p className="mt-3 text-base text-bg/90" data-tina-field={tinaField(s as never, "label")}>{s.label}</p>
              {s.note && (
                <p className="mt-1 text-sm text-bg/55" data-tina-field={tinaField(s as never, "note")}>{s.note}</p>
              )}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
