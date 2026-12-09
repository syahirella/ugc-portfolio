"use client";
import { useEffect, useState } from "react";

/** Sakura petals drifting slowly down the page. Decorative; off with reduced motion. */
export default function Petals({ count = 16 }: { count?: number }) {
  const [petals, setPetals] = useState<{ left: number; delay: number; dur: number; size: number; hue: string; sway: number }[]>([]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hues = ["rgb(var(--berry) / 0.75)", "rgb(var(--soft))", "rgb(var(--berry) / 0.5)", "rgb(var(--matcha) / 0.55)"];
    setPetals(
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: -Math.random() * 20,
        dur: 14 + Math.random() * 14,
        size: 9 + Math.random() * 12,
        hue: hues[i % hues.length],
        sway: 30 + Math.random() * 60,
      }))
    );
  }, [count]);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[55] overflow-hidden">
      {petals.map((p, i) => (
        <span
          key={i}
          className="petal"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.8,
            background: p.hue,
            animationDuration: `${p.dur}s, ${p.dur / 3}s`,
            animationDelay: `${p.delay}s, ${p.delay}s`,
            ["--sway" as string]: `${p.sway}px`,
          }}
        />
      ))}
    </div>
  );
}
