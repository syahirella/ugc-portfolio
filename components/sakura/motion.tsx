"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

export const ease = [0.22, 1, 0.36, 1] as const;
export const easeInOut = [0.76, 0, 0.24, 1] as const;

/** Magazine-style folio: "04 — The Creative Edit". */
export function Folio({ n, children, className = "", light = false }: { n: string; children: React.ReactNode; className?: string; light?: boolean }) {
  return (
    <div className={`flex items-center gap-4 font-sksans text-[0.66rem] uppercase tracking-[0.38em] ${light ? "text-sk-ivory/70" : "text-sk-rose"} ${className}`}>
      <span className="font-skdisplay text-[0.95rem] italic tracking-normal">{n}</span>
      <span className={`h-px w-10 ${light ? "bg-sk-ivory/40" : "bg-sk-rose/40"}`} />
      <span>{children}</span>
    </div>
  );
}

/** Words rise out of a mask, one after another. */
export function Lines({ text, className = "", delay = 0, stagger = 0.07, once = true }: { text: string; className?: string; delay?: number; stagger?: number; once?: boolean }) {
  const words = text.split(" ");
  return (
    <span className={className} aria-label={text} role="text">
      {words.map((w, i) => (
        <span key={i} aria-hidden className="-mr-[0.22em] -mt-[0.12em] inline-block overflow-hidden pb-[0.16em] pr-[0.22em] pt-[0.12em] align-bottom">
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: "115%", rotate: 4 }}
            whileInView={{ y: "0%", rotate: 0 }}
            viewport={{ once, margin: "-50px" }}
            transition={{ duration: 1.05, delay: delay + i * stagger, ease }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Letters drop in one by one (for big display words). */
export function Letters({ text, className = "", delay = 0, stagger = 0.045, animateNow = false, color }: { text: string; className?: string; delay?: number; stagger?: number; animateNow?: boolean; color?: (i: number, n: number) => string }) {
  const chars = Array.from(text);
  const props = (i: number) =>
    animateNow
      ? { initial: { y: "105%", opacity: 0 }, animate: { y: "0%", opacity: 1 } }
      : { initial: { y: "105%", opacity: 0 }, whileInView: { y: "0%", opacity: 1 }, viewport: { once: true, margin: "-40px" } };
  return (
    <span className={className} aria-label={text} role="text">
      {chars.map((c, i) => (
        <span key={i} aria-hidden className="-mb-[0.18em] -mr-[0.08em] -mt-[0.1em] inline-block overflow-hidden pb-[0.28em] pr-[0.08em] pt-[0.1em] align-bottom">
          <motion.span className="inline-block" style={color ? { color: color(i, chars.length) } : undefined} {...props(i)} transition={{ duration: 1.1, delay: delay + i * stagger, ease }}>
            {c === " " ? " " : c}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Rises softly into view. */
export function Rise({ children, className = "", delay = 0, y = 26, as = "div" }: { children: React.ReactNode; className?: string; delay?: number; y?: number; as?: "div" | "li" }) {
  const C = as === "li" ? motion.li : motion.div;
  return (
    <C className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 1, delay, ease }}>
      {children}
    </C>
  );
}

/**
 * The real number is always in the page (so it is never stuck at zero if
 * animation fails). When it first comes into view it counts up to itself.
 */
export function Count({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "-30px" });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const m = value.match(/^([^0-9]*)([0-9]+(?:\.[0-9]+)?)(.*)$/);
    if (!m || !seen || reduce) return;
    const target = parseFloat(m[2]);
    const dec = (m[2].split(".")[1] || "").length;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 1900);
      const e = 1 - Math.pow(1 - p, 4);
      setShown(p >= 1 ? value : `${m[1]}${(target * e).toFixed(dec)}${m[3]}`);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    // safety net: always end on the real value
    const done = setTimeout(() => setShown(value), 2600);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(done);
      setShown(value);
    };
  }, [seen, reduce, value]);
  return (
    <span ref={ref} aria-label={value} className="tabular-nums">
      <span aria-hidden>{shown}</span>
    </span>
  );
}

/** A hand-drawn stroke that draws itself in (underline, circle, arrow). */
export function Scribble({ d, className = "", delay = 0, width = 2, viewBox = "0 0 200 40" }: { d: string; className?: string; delay?: number; width?: number; viewBox?: string }) {
  return (
    <svg viewBox={viewBox} aria-hidden fill="none" className={className} preserveAspectRatio="none">
      <motion.path
        d={d}
        stroke="currentColor"
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 1.3, delay, ease: easeInOut }}
      />
    </svg>
  );
}

/** Pulls its content gently toward the mouse. */
export function Magnetic({ children, strength = 0.28, className = "" }: { children: React.ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 17 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 17 });
  return (
    <motion.div
      ref={ref}
      className={`inline-block ${className}`}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** A single sakura blossom (five notched petals). */
export function Blossom({ className = "", petal = "#F5D5DF", heart = "#A65D72" }: { className?: string; petal?: string; heart?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden className={className}>
      {[0, 72, 144, 216, 288].map((r) => (
        <path key={r} transform={`rotate(${r})`} d="M0 -4 C -16 -14 -20 -34 -9 -44 L 0 -38 L 9 -44 C 20 -34 16 -14 0 -4 Z" fill={petal} stroke="rgba(166,93,114,0.35)" strokeWidth="1" />
      ))}
      <circle r="6" fill={heart} />
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <circle key={r} cx={Math.cos((r * Math.PI) / 180) * 11} cy={Math.sin((r * Math.PI) / 180) * 11} r="1.6" fill={heart} />
      ))}
    </svg>
  );
}

/** Small spaced capitals. */
export function Caps({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`font-sksans text-[0.66rem] uppercase tracking-[0.36em] ${className}`}>{children}</p>;
}

/** Shared helpers */
export const norm = (s?: string | null) => (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
