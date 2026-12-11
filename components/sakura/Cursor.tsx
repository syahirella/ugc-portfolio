"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";

/**
 * Desktop cursor: a tiny sakura blossom with a thin ring that trails behind.
 * Over links and buttons the ring opens up; things marked data-sk="Play" etc.
 * show that word. Now and then a tiny petal falls from it. Off on touchscreens.
 */
export default function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 260, damping: 26, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 260, damping: 26, mass: 0.6 });
  const [on, setOn] = useState(false);
  const [label, setLabel] = useState("");
  const [hover, setHover] = useState(false);
  const [down, setDown] = useState(false);
  const [trail, setTrail] = useState<{ id: number; x: number; y: number; r: number }[]>([]);
  const lastDrop = useRef(0);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setOn(true);
    document.documentElement.classList.add("sk-cursor");
    let lx = 0, ly = 0;
    const look = (el: Element | null) => {
      const t = el?.closest?.("[data-sk],a,button,select,label,[role=button],[role=tab]");
      setHover(!!t);
      setLabel(t?.getAttribute("data-sk") || "");
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      look(e.target as Element);
      const now = performance.now();
      const sp = Math.hypot(e.clientX - lx, e.clientY - ly);
      lx = e.clientX;
      ly = e.clientY;
      if (sp > 14 && now - lastDrop.current > 260 && Math.random() < 0.5) {
        lastDrop.current = now;
        const id = now;
        setTrail((t) => [...t.slice(-6), { id, x: e.clientX, y: e.clientY, r: Math.random() * 360 }]);
        setTimeout(() => setTrail((t) => t.filter((p) => p.id !== id)), 1400);
      }
    };
    const scroll = () => look(document.elementFromPoint(x.get(), y.get()));
    const d = () => setDown(true);
    const u = () => setDown(false);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pointerdown", d);
    window.addEventListener("pointerup", u);
    return () => {
      document.documentElement.classList.remove("sk-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pointerdown", d);
      window.removeEventListener("pointerup", u);
    };
  }, [x, y]);

  if (!on) return null;
  const ring = label ? 76 : hover ? 46 : 30;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[95]">
      {trail.map((p) => (
        <span key={p.id} className="sk-trail absolute h-[7px] w-[6px] rounded-[60%_60%_50%_50%/80%_80%_30%_30%] bg-sk-dusty/80" style={{ left: p.x, top: p.y, ["--r" as string]: `${p.r}deg` }} />
      ))}
      <motion.div style={{ x: rx, y: ry }} className="absolute left-0 top-0">
        <motion.div
          animate={{ width: ring, height: ring, scale: down ? 0.85 : 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 24 }}
          className={`-translate-x-1/2 -translate-y-1/2 grid place-items-center rounded-full transition-colors duration-300 ${label ? "bg-sk-cherry/88 backdrop-blur-sm" : "border border-sk-rose/60"}`}
        >
          <AnimatePresence>
            {label && (
              <motion.span key={label} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="pl-[0.28em] font-sksans text-[0.56rem] uppercase tracking-[0.28em] text-sk-ivory">
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
      <motion.div style={{ x, y }} className="absolute left-0 top-0">
        <motion.svg
          viewBox="-50 -50 100 100"
          animate={{ rotate: 360, scale: label ? 0 : hover ? 0.7 : 1 }}
          transition={{ rotate: { duration: 9, repeat: Infinity, ease: "linear" }, scale: { duration: 0.25 } }}
          className="-ml-[7px] -mt-[7px] h-[14px] w-[14px] drop-shadow-[0_1px_1px_rgba(114,47,55,0.25)]"
        >
          {[0, 72, 144, 216, 288].map((r) => (
            <path key={r} transform={`rotate(${r})`} d="M0 -4 C -16 -14 -20 -34 -9 -44 L 0 -38 L 9 -44 C 20 -34 16 -14 0 -4 Z" fill="#F2B8C8" stroke="#A65D72" strokeWidth="3" />
          ))}
          <circle r="7" fill="#A65D72" />
        </motion.svg>
      </motion.div>
    </div>
  );
}
