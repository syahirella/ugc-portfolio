"use client";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

export const ease = [0.22, 1, 0.36, 1] as const;

/** Small spaced capitals, the "PORTFOLIO" look. */
export function Caps({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`font-lxsans text-[0.68rem] font-normal uppercase tracking-[0.42em] ${className}`}>{children}</p>;
}

/** Words slide up out of a mask, one after another. */
export function Lines({ text, className = "", delay = 0, as: Tag = "span" }: { text: string; className?: string; delay?: number; as?: "span" | "h2" | "h3" | "p" }) {
  const words = text.split(" ");
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="-mr-[0.25em] -mt-[0.1em] inline-block overflow-hidden pb-[0.16em] pr-[0.25em] pt-[0.1em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: "110%" }}
            whileInView={{ y: "0%" }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, delay: delay + i * 0.06, ease }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/** Fades and rises into view. */
export function Rise({ children, className = "", delay = 0, y = 28 }: { children: React.ReactNode; className?: string; delay?: number; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 1, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/** Numbers count up the first time they come into view ("1.2M+", "84%"). */
export function Count({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const m = value.match(/^([^0-9]*)([0-9]+(?:\.[0-9]+)?)(.*)$/);
  const [shown, setShown] = useState(m ? `${m[1]}0${m[3]}` : value);
  useEffect(() => {
    if (!m || !seen) return;
    if (reduce) return setShown(value);
    const target = parseFloat(m[2]);
    const dec = (m[2].split(".")[1] || "").length;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 1800);
      const e = 1 - Math.pow(1 - p, 4);
      setShown(`${m[1]}${(target * e).toFixed(dec)}${m[3]}`);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen]);
  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden>{shown}</span>
    </span>
  );
}

/** Little four-point sparkle. */
export function Spark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path d="M12 0c.6 6.6 5.4 11.4 12 12-6.6.6-11.4 5.4-12 12-.6-6.6-5.4-11.4-12-12C6.6 11.4 11.4 6.6 12 0Z" fill="currentColor" />
    </svg>
  );
}

/** Washi tape strip. */
export function Tape({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`absolute block h-7 w-24 bg-lx-rose/55 shadow-sm backdrop-blur-[1px] [clip-path:polygon(3%_0,97%_4%,100%_50%,96%_100%,2%_96%,0_50%)] ${className}`} />;
}
