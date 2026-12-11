"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PortfolioItem } from "@/lib/types";
import { ease } from "./motion";

type Open = (index: number, from?: HTMLElement | null, at?: number) => void;
const Ctx = createContext<Open>(() => {});
export const usePlayer = () => useContext(Ctx);

type Lenisish = { stop: () => void; start: () => void };
const lenis = () => (window as unknown as { __lenis?: Lenisish }).__lenis;

/**
 * One cinematic player for every video on the page. The video grows out of the
 * card that was clicked, plays with sound (background music fades down) and
 * keeps its original 9:16 shape. ←/→ or the arrows move between videos; Esc closes.
 */
export default function PlayerProvider({ items, children }: { items: PortfolioItem[]; children: React.ReactNode }) {
  const [state, setState] = useState<{ i: number; from: DOMRect | null; at: number } | null>(null);
  const open: Open = useCallback((i, from, at = 0) => setState({ i, from: from?.getBoundingClientRect() ?? null, at }), []);
  const close = useCallback(() => setState(null), []);
  const go = useCallback((d: number) => setState((s) => (s ? { i: (s.i + d + items.length) % items.length, from: null, at: 0 } : s)), [items.length]);

  return (
    <Ctx.Provider value={open}>
      {children}
      <AnimatePresence>{state && items[state.i] && <Stage key="stage" item={items[state.i]} i={state.i} n={items.length} from={state.from} at={state.at} onClose={close} onGo={go} />}</AnimatePresence>
    </Ctx.Provider>
  );
}

function Stage({ item, i, n, from, at, onClose, onGo }: { item: PortfolioItem; i: number; n: number; from: DOMRect | null; at: number; onClose: () => void; onGo: (d: number) => void }) {
  const v = useRef<HTMLVideoElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [target, setTarget] = useState<{ w: number; h: number; x: number; y: number } | null>(null);
  const mounted = target !== null;

  useEffect(() => {
    const fit = () => {
      const mobile = window.innerWidth < 768;
      const maxH = window.innerHeight * (mobile ? 0.7 : 0.86);
      const maxW = mobile ? window.innerWidth * 0.86 : window.innerWidth * 0.42;
      let h = maxH;
      let w = (h * 9) / 16;
      if (w > maxW) {
        w = maxW;
        h = (w * 16) / 9;
      }
      const x = mobile ? (window.innerWidth - w) / 2 : window.innerWidth * 0.5 - w - 24;
      const y = mobile ? 70 : (window.innerHeight - h) / 2;
      setTarget({ w, h, x: Math.max(16, x), y });
    };
    fit();
    window.addEventListener("resize", fit);
    lenis()?.stop();
    document.documentElement.style.overflow = "hidden";
    closeBtn.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onGo(1);
      if (e.key === "ArrowLeft") onGo(-1);
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("resize", fit);
      window.removeEventListener("keydown", key);
      document.documentElement.style.overflow = "";
      lenis()?.start();
    };
  }, [onClose, onGo]);

  useEffect(() => {
    const el = v.current;
    if (!el) return;
    if (at) el.currentTime = at;
    el.play().catch(() => {
      // autoplay with sound blocked: play muted, the controls can unmute
      el.muted = true;
      el.play().catch(() => {});
    });
  }, [i, at, mounted]);

  if (!target) return null;
  const start = from ? { left: from.left, top: from.top, width: from.width, height: from.height, borderRadius: 14 } : { left: target.x, top: target.y + 40, width: target.w, height: target.h, borderRadius: 18, opacity: 0 };

  return (
    <motion.div role="dialog" aria-modal aria-label={`${item.brand || ""} — ${item.title}`} data-lenis-prevent className="fixed inset-0 z-[96]" initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.45 } }}>
      <motion.div className="absolute inset-0 bg-sk-choco/92 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} onClick={onClose} />
      <motion.div
        key={i}
        className="absolute overflow-hidden bg-black shadow-[0_40px_120px_-30px_rgba(0,0,0,0.8)]"
        initial={start}
        animate={{ left: target.x, top: target.y, width: target.w, height: target.h, borderRadius: 18, opacity: 1 }}
        transition={{ duration: 0.8, ease }}
      >
        <video ref={v} key={item.video || i} src={item.video || undefined} poster={item.poster || undefined} controls playsInline className="h-full w-full object-cover" />
      </motion.div>
      <motion.div
        key={`t${i}`}
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 0.25, ease }}
        className="absolute bottom-6 left-0 right-0 px-6 text-center text-sk-ivory md:bottom-auto md:left-1/2 md:right-auto md:top-1/2 md:max-w-sm md:-translate-y-1/2 md:px-0 md:pl-6 md:text-left"
      >
        <p className="font-sksans text-[0.6rem] uppercase tracking-[0.36em] text-sk-sakura/80">
          No. {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} {item.videoType ? `· ${item.videoType}` : ""}
        </p>
        <p className="mt-3 font-skdisplay text-[2.4rem] italic leading-none md:text-[3.4rem]">{item.brand || "Spec work"}</p>
        <p className="mt-3 font-skserif text-xl leading-snug text-sk-ivory/85 md:text-2xl">{item.title}</p>
        <div className="mt-5 flex justify-center gap-3 md:mt-8 md:justify-start">
          {[
            [-1, "Previous video", "←"],
            [1, "Next video", "→"],
          ].map(([d, l, s]) => (
            <button key={l as string} type="button" aria-label={l as string} onClick={() => onGo(d as number)} className="grid h-11 w-11 place-items-center rounded-full border border-sk-ivory/40 transition-colors hover:bg-sk-ivory hover:text-sk-cherry">
              {s}
            </button>
          ))}
        </div>
      </motion.div>
      <button ref={closeBtn} type="button" onClick={onClose} className="absolute right-5 top-5 rounded-full border border-sk-ivory/30 px-4 py-2 font-sksans text-[0.6rem] uppercase tracking-[0.32em] text-sk-ivory/90 hover:bg-sk-ivory hover:text-sk-cherry">
        Close ✕
      </button>
    </motion.div>
  );
}
