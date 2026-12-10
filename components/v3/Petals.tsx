"use client";
import { useEffect, useRef, useState } from "react";

/** Sakura petals drifting slowly down the page. They float out of the way of your cursor or finger. Decorative; off with reduced motion. */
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

  // Petals near the pointer get gently blown away from it, then drift back.
  const wraps = useRef<(HTMLSpanElement | null)[]>([]);
  useEffect(() => {
    if (!petals.length) return;
    let raf = 0;
    let px = -999, py = -999;
    const R = 130;
    const update = () => {
      raf = 0;
      wraps.current.forEach((w) => {
        const el = w?.firstElementChild as HTMLElement | null;
        if (!w || !el) return;
        const r = el.getBoundingClientRect();
        const cur = (w.dataset.off || "0,0").split(",").map(Number);
        const dx = r.left + r.width / 2 - cur[0] - px;
        const dy = r.top + r.height / 2 - cur[1] - py;
        const d = Math.hypot(dx, dy) || 1;
        const k = d < R ? ((R - d) / R) * 90 : 0;
        const ox = (dx / d) * k, oy = (dy / d) * k;
        w.dataset.off = `${ox},${oy}`;
        w.style.transform = `translate(${ox}px, ${oy}px)`;
      });
    };
    const move = (e: PointerEvent) => {
      px = e.clientX; py = e.clientY;
      if (!raf) raf = requestAnimationFrame(update);
    };
    const away = () => { px = -999; py = -999; if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    document.addEventListener("pointerleave", away);
    const settle = setInterval(() => { if (!raf) raf = requestAnimationFrame(update); }, 400);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      document.removeEventListener("pointerleave", away);
      clearInterval(settle);
      cancelAnimationFrame(raf);
    };
  }, [petals]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[55] overflow-hidden">
      {petals.map((p, i) => (
        <span
          key={i}
          ref={(el) => { wraps.current[i] = el; }}
          className="absolute inset-0 transition-transform duration-700 ease-out"
        >
        <span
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
        </span>
      ))}
    </div>
  );
}
