"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ease, easeInOut } from "./motion";
import { gust } from "./Petals";

/**
 * About two seconds: a blossom opens, the signature writes itself, then the
 * page is revealed through an opening camera aperture with a gust of petals.
 * Shown once per visit; any tap or key skips it.
 */
export default function Loader({ name, onDone }: { name: string; onDone?: () => void }) {
  const [show, setShow] = useState(true);
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("sk-loader") === "1";
      sessionStorage.setItem("sk-loader", "1");
    } catch {}
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShow(false);
      onDone?.();
      return;
    }
    document.documentElement.style.overflow = "hidden";
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = true;
      gust();
      setShow(false);
    };
    const t = setTimeout(end, 2300);
    window.addEventListener("pointerdown", end);
    window.addEventListener("keydown", end);
    return () => {
      clearTimeout(t);
      window.removeEventListener("pointerdown", end);
      window.removeEventListener("keydown", end);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AnimatePresence
      onExitComplete={() => {
        document.documentElement.style.overflow = "";
        onDone?.();
      }}
    >
      {show && (
        <motion.div
          key="loader"
          aria-hidden
          className="fixed inset-0 z-[100] grid place-items-center bg-sk-ivory"
          initial={{ clipPath: "circle(150% at 50% 46%)" }}
          exit={{ clipPath: "circle(0% at 50% 46%)" }}
          transition={{ duration: 1.05, ease: easeInOut }}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_46%,#F5D5DF_0%,transparent_70%)] opacity-70" />
          <div className="relative text-center">
            <svg viewBox="-60 -60 120 120" className="mx-auto h-24 w-24 overflow-visible sm:h-28 sm:w-28">
              {[0, 72, 144, 216, 288].map((r, i) => (
                <motion.g key={r} transform={`rotate(${r})`}>
                  <motion.path
                    d="M0 -4 C -18 -14 -23 -38 -10 -50 L 0 -43 L 10 -50 C 23 -38 18 -14 0 -4 Z"
                    fill="#F5D5DF"
                    stroke="#D99AAE"
                    strokeWidth="1.2"
                    style={{ transformOrigin: "0px 0px" }}
                    initial={{ scale: 0, rotate: -40, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ duration: 0.9, delay: 0.1 + i * 0.08, ease }}
                  />
                </motion.g>
              ))}
              <motion.circle r="7" fill="#A65D72" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6, duration: 0.6, ease }} />
              {[0, 60, 120, 180, 240, 300].map((r, i) => (
                <motion.circle
                  key={r}
                  r="2"
                  fill="#A65D72"
                  initial={{ cx: 0, cy: 0, opacity: 0 }}
                  animate={{ cx: Math.cos((r * Math.PI) / 180) * 14, cy: Math.sin((r * Math.PI) / 180) * 14, opacity: 1 }}
                  transition={{ delay: 0.7 + i * 0.03, duration: 0.6, ease }}
                />
              ))}
            </svg>
            <motion.p
              className="mt-2 px-6 font-sksign text-[clamp(3.6rem,12vw,6.4rem)] leading-[1.1] text-sk-cherry"
              initial={{ clipPath: "inset(-30% 100% -30% 0%)" }}
              animate={{ clipPath: "inset(-30% -5% -30% 0%)" }}
              transition={{ duration: 1.3, delay: 0.55, ease: easeInOut }}
            >
              {name}
            </motion.p>
            <motion.p
              className="mt-1 font-sksans text-[0.62rem] uppercase text-sk-rose"
              initial={{ opacity: 0, letterSpacing: "0.2em" }}
              animate={{ opacity: 1, letterSpacing: "0.6em" }}
              transition={{ duration: 1.2, delay: 1, ease }}
            >
              The Sakura Edit
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
