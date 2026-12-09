"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

/**
 * Aesthetic cursor: a small dot, a soft trailing ring that grows over links and
 * shows "Play" over videos, a gentle sparkle trail and a heart burst on click.
 * Only on devices with a mouse, and never when "reduce motion" is on.
 */
type Mode = "default" | "link" | "play" | "text";

export default function Cursor({
  trail = ["✦", "·"],
  burst = ["✦", "♡"],
  colors,
  dot,
}: { trail?: string[]; burst?: string[]; colors?: string[]; dot?: React.ReactNode } = {}) {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<Mode>("default");
  const [label, setLabel] = useState("");
  const [hidden, setHidden] = useState(true);
  const [down, setDown] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 260, damping: 26, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 260, damping: 26, mass: 0.6 });
  const layer = useRef<HTMLDivElement>(null);
  const last = useRef({ t: 0, x: 0, y: 0 });

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(fine.matches && !calm.matches);
    update();
    fine.addEventListener("change", update);
    calm.addEventListener("change", update);
    return () => {
      fine.removeEventListener("change", update);
      calm.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!enabled) {
      root.classList.remove("has-custom-cursor");
      return;
    }
    root.classList.add("has-custom-cursor");

    const spawn = (cx: number, cy: number, char: string, cls: string, dx = 0, dy = 0) => {
      const el = document.createElement("span");
      el.textContent = char;
      el.className = `cursor-particle ${cls}`;
      el.style.left = `${cx}px`;
      el.style.top = `${cy}px`;
      el.style.setProperty("--dx", `${dx}px`);
      el.style.setProperty("--dy", `${dy}px`);
      if (colors?.length) el.style.color = colors[Math.floor(Math.random() * colors.length)];
      layer.current?.appendChild(el);
      el.addEventListener("animationend", () => el.remove());
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      setHidden(false);
      const t = e.timeStamp;
      const dist = Math.hypot(e.clientX - last.current.x, e.clientY - last.current.y);
      if (t - last.current.t > 70 && dist > 40) {
        last.current = { t, x: e.clientX, y: e.clientY };
        spawn(e.clientX, e.clientY, trail[Math.floor(Math.random() * trail.length)], "cursor-sparkle", (Math.random() - 0.5) * 24, 18 + Math.random() * 14);
      }
      const target = e.target as Element | null;
      const play = target?.closest("[data-cursor]") as HTMLElement | null;
      if (play) {
        setMode("play");
        setLabel(play.dataset.cursor || "Play");
      } else if (target?.closest("input, textarea, select")) {
        setMode("text");
      } else if (target?.closest("a, button, [role='button'], label")) {
        setMode("link");
      } else {
        setMode("default");
      }
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      setDown(true);
      for (let i = 0; i < 7; i++) {
        const a = (Math.PI * 2 * i) / 7 + Math.random() * 0.4;
        const r = 34 + Math.random() * 18;
        spawn(e.clientX, e.clientY, burst[i % burst.length], "cursor-burst", Math.cos(a) * r, Math.sin(a) * r);
      }
    };
    const onUp = () => setDown(false);
    const onLeave = () => setHidden(true);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.addEventListener("mouseleave", onLeave);
    return () => {
      root.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled, x, y]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!enabled) return null;

  const size = mode === "play" ? 88 : mode === "link" ? 54 : mode === "text" ? 6 : 34;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[90]">
      <div ref={layer} className="absolute inset-0 overflow-hidden" />
      <motion.div
        className="absolute left-0 top-0"
        style={{ x: rx, y: ry }}
        animate={{ opacity: hidden ? 0 : 1 }}
      >
        <motion.div
          className={`grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ${
            mode === "play"
              ? "bg-accent text-white shadow-[0_10px_30px_-8px_rgb(var(--accent)/0.6)]"
              : mode === "link"
                ? "border border-accent/60 bg-soft/50 backdrop-blur-[2px]"
                : "border border-ink/35"
          }`}
          animate={{ width: size, height: size, scale: down ? 0.82 : 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 24 }}
        >
          {mode === "play" && (
            <span className="text-[0.68rem] font-medium uppercase tracking-[0.16em]">{label}</span>
          )}
        </motion.div>
      </motion.div>
      <motion.div className="absolute left-0 top-0" style={{ x, y }} animate={{ opacity: hidden || mode === "play" ? 0 : 1 }}>
        <div className="-translate-x-1/2 -translate-y-1/2">{dot || <div className="h-1.5 w-1.5 rounded-full bg-accent" />}</div>
      </motion.div>
    </div>
  );
}
