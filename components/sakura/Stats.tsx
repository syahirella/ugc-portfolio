"use client";
import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import type { SiteContent, StatItem } from "@/lib/types";
import { Count, Folio, Lines, Rise } from "./motion";

/** Why each number matters to a brand, matched by what the stat is about. */
function why(s: StatItem) {
  const l = `${s.label} ${s.note}`.toLowerCase();
  if (l.includes("non-follower") || l.includes("new audience")) return ["Non-follower reach", "Connecting your brand with new audiences."];
  if (l.includes("search")) return ["Search discovery", "Discoverable content with lasting relevance."];
  if (l.includes("brand video") || l.includes("campaign")) return ["Campaign views", "Real results from real collaborations."];
  if (l.includes("views")) return ["Total views", "Content that travels beyond the feed."];
  return ["", ""];
}

const LAYOUT = [
  { size: "w-[min(78vw,330px)]", off: "lg:mt-0", depth: 26, float: "0s" },
  { size: "w-[min(66vw,260px)]", off: "lg:mt-40", depth: 40, float: "-2.5s" },
  { size: "w-[min(70vw,280px)]", off: "lg:-mt-10", depth: 34, float: "-1.2s" },
  { size: "w-[min(62vw,240px)]", off: "lg:mt-24", depth: 48, float: "-3.6s" },
];

function Bubble({ s, i, mx, my }: { s: StatItem; i: number; mx: MotionValue<number>; my: MotionValue<number> }) {
  const L = LAYOUT[i % LAYOUT.length];
  const x = useTransform(mx, [-1, 1], [-L.depth, L.depth]);
  const y = useTransform(my, [-1, 1], [-L.depth * 0.6, L.depth * 0.6]);
  const rx = useTransform(my, [-1, 1], [12, -12]);
  const ry = useTransform(mx, [-1, 1], [-12, 12]);
  const hx = useTransform(mx, [-1, 1], ["22%", "38%"]);
  const hy = useTransform(my, [-1, 1], ["16%", "30%"]);
  const [title, line] = why(s);
  return (
    <div className={`flex flex-col items-center text-center ${L.off}`}>
      <motion.div style={{ x, y, rotateX: rx, rotateY: ry }} className="relative [perspective:800px]">
        <div className="sk-floaty relative" style={{ animationDelay: L.float }}>
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ type: "spring", stiffness: 90, damping: 12, delay: i * 0.12 }}
            className={`sk-glass relative grid aspect-square ${L.size} place-items-center rounded-full`}
          >
            <motion.span aria-hidden style={{ left: hx, top: hy }} className="absolute h-[22%] w-[34%] -rotate-[28deg] rounded-[50%] bg-white/80 blur-[6px]" />
            <span aria-hidden className="absolute bottom-[12%] right-[18%] h-[8%] w-[16%] rotate-[-30deg] rounded-[50%] bg-white/50 blur-[4px]" />
            <span className="relative px-[14%]">
              <span className="block font-skdisplay text-[clamp(2.6rem,5vw,4.4rem)] leading-none text-sk-cherry">
                <Count value={s.value || ""} />
              </span>
              <span className="mt-3 block font-sksans text-[0.58rem] uppercase leading-relaxed tracking-[0.24em] text-sk-choco/80">{s.label}</span>
            </span>
          </motion.div>
          <span aria-hidden className="absolute -bottom-10 left-1/2 h-6 w-[60%] -translate-x-1/2 rounded-[50%] bg-sk-cherry/25 blur-[14px]" />
        </div>
      </motion.div>
      <div className="mt-14 max-w-[17rem]">
        {title && <p className="font-sksans text-[0.6rem] uppercase tracking-[0.34em] text-sk-rose">{title}</p>}
        {line && <p className="mt-2 font-skdisplay text-[1.35rem] italic leading-snug text-sk-choco">{line}</p>}
        {s.note && <p className="mt-2 font-skserif text-base italic text-sk-choco/60">{s.note}</p>}
      </div>
    </div>
  );
}

export default function Stats({ stats }: { stats: SiteContent["stats"] }) {
  const items = (stats?.items || []).filter((s) => s?.value) as StatItem[];
  const mx = useSpring(useMotionValue(0), { stiffness: 50, damping: 16 });
  const my = useSpring(useMotionValue(0), { stiffness: 50, damping: 16 });
  const ref = useRef<HTMLElement>(null);
  if (!items.length) return null;
  return (
    <section
      ref={ref}
      id="results"
      data-petals="0.55"
      data-folio="03"
      data-title={stats?.heading || "Beyond the visuals"}
      data-bg="#F5D5DF"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        mx.set((e.clientX / window.innerWidth) * 2 - 1);
        my.set((e.clientY / window.innerHeight) * 2 - 1);
      }}
      className="relative overflow-hidden py-28 sm:py-36"
    >
      <div aria-hidden className="pointer-events-none absolute left-[30%] top-[20%] h-[420px] w-[420px] rounded-full bg-sk-dusty/50 blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute bottom-[10%] right-[8%] h-[380px] w-[380px] rounded-full bg-[#fff3ec] blur-[90px]" />
      <div className="relative mx-auto grid max-w-[1440px] gap-16 px-5 sm:px-10 lg:grid-cols-12">
        <div className="lg:sticky lg:top-32 lg:col-span-4 lg:self-start">
          <Folio n="03">The numbers</Folio>
          <h2 className="mt-6 font-skdisplay text-[clamp(3rem,6.4vw,6rem)] leading-[0.92] tracking-[-0.03em] text-sk-choco">
            <Lines text={stats?.heading || "Beyond the visuals"} />
          </h2>
          <Rise delay={0.25}>
            <p className="mt-8 max-w-sm font-skserif text-[1.4rem] leading-snug text-sk-choco/80">
              Beautiful visuals are where it starts. <em className="text-sk-cherry">Here&apos;s what they do for the brands I work with</em> — real numbers from my own TikTok and Instagram.
            </p>
          </Rise>
        </div>
        <div className="grid grid-cols-1 gap-y-20 sm:grid-cols-2 sm:gap-x-10 lg:col-span-8">
          {items.map((s, i) => (
            <Bubble key={i} s={s} i={i} mx={mx} my={my} />
          ))}
        </div>
      </div>
    </section>
  );
}
