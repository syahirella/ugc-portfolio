"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ease } from "./ui";

/** Opening: the name is written in script, a hairline draws, then the curtain lifts. Once per visit. */
export default function Intro({ name }: { name: string }) {
  const [show, setShow] = useState(true);
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("lx-intro") === "1";
      sessionStorage.setItem("lx-intro", "1");
    } catch {}
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShow(false);
      return;
    }
    document.documentElement.style.overflow = "hidden";
    const t = setTimeout(() => setShow(false), 2500);
    const skip = () => setShow(false);
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    return () => {
      clearTimeout(t);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, []);
  useEffect(() => {
    if (!show) document.documentElement.style.overflow = "";
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          aria-hidden
          className="fixed inset-0 z-[100] grid place-items-center bg-lx-ivory"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="text-center">
            <motion.p
              className="font-lxscript text-[clamp(3.6rem,13vw,8rem)] leading-none text-lx-espresso"
              initial={{ clipPath: "inset(-20% 100% -20% 0%)" }}
              animate={{ clipPath: "inset(-20% 0% -20% 0%)" }}
              transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1], delay: 0.15 }}
            >
              {name}
            </motion.p>
            <motion.span
              className="mx-auto mt-4 block h-px bg-lx-mocha/50"
              initial={{ width: 0 }}
              animate={{ width: 160 }}
              transition={{ duration: 1, delay: 0.9, ease }}
            />
            <motion.p
              className="mt-4 font-lxsans text-[0.65rem] uppercase tracking-[0.6em] text-lx-mocha"
              initial={{ opacity: 0, letterSpacing: "0.2em" }}
              animate={{ opacity: 1, letterSpacing: "0.6em" }}
              transition={{ duration: 1.2, delay: 1.1, ease }}
            >
              UGC Portfolio
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
