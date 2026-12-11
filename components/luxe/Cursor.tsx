"use client";
import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

/** A soft ring that trails the mouse and opens up with a word over things you can click. */
export default function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 380, damping: 32, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 380, damping: 32, mass: 0.5 });
  const [label, setLabel] = useState("");
  const [hover, setHover] = useState(false);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setOn(true);
    const look = (el: Element | null) => {
      const t = el?.closest?.("[data-lx],a,button,select,input,textarea,[role=button]");
      setHover(!!t);
      setLabel(t?.getAttribute("data-lx") || "");
    };
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      look(e.target as Element | null);
    };
    // the page moves under a still mouse while scrolling
    const scroll = () => look(document.elementFromPoint(x.get(), y.get()));
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
    };
  }, [x, y]);

  if (!on) return null;
  const size = label ? 84 : hover ? 46 : 14;
  return (
    <motion.div
      aria-hidden
      style={{ x: sx, y: sy }}
      className="pointer-events-none fixed left-0 top-0 z-[90] hidden md:block"
    >
      <motion.div
        animate={{ width: size, height: size }}
        transition={{ type: "spring", stiffness: 300, damping: 26 }}
        className={`-translate-x-1/2 -translate-y-1/2 grid place-items-center rounded-full font-lxsans text-[0.6rem] uppercase tracking-[0.3em] text-lx-ivory ${label ? "bg-lx-espresso/85 backdrop-blur" : hover ? "border border-lx-espresso/50" : "bg-lx-mauve"}`}
      >
        {label && <span className="pl-[0.3em]">{label}</span>}
      </motion.div>
    </motion.div>
  );
}
