"use client";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { shutterSound } from "./Sound";

export type CameraHandle = { fire: () => void };

const tc = (s: number) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  const f = Math.floor((s % 1) * 24);
  return `00:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
};

/**
 * The nostalgic pink digital camera. The showreel plays on its screen.
 * Pressing the shutter (or anywhere on the camera) closes the shutter curtains,
 * flashes, clicks (if sound effects are on) and calls onShot.
 * It has real thickness, so it looks solid when it tilts toward the cursor.
 */
const Camera = forwardRef<CameraHandle, { video?: string | null; poster?: string | null; label?: string | null; shots: number; onShot: () => void }>(
  function Camera({ video, poster, label, shots, onShot }, ref) {
    const vid = useRef<HTMLVideoElement>(null);
    const [time, setTime] = useState(0);
    const [fire, setFire] = useState(0);
    const busy = useRef(false);

    useEffect(() => {
      const v = vid.current;
      if (!v) return;
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) v.play().catch(() => {});
      const id = setInterval(() => setTime(v.currentTime || 0), 1000 / 12);
      return () => clearInterval(id);
    }, [video]);

    const shoot = () => {
      if (busy.current) return;
      busy.current = true;
      setTimeout(() => (busy.current = false), 650);
      setFire((f) => f + 1);
      shutterSound();
      window.dispatchEvent(new Event("sk:flash"));
      setTimeout(onShot, 160);
    };
    useImperativeHandle(ref, () => ({ fire: shoot }));

    const body = "rounded-[7%/10%]";
    return (
      <div className="relative aspect-[1.52] w-full select-none [transform-style:preserve-3d]">
        {/* thickness */}
        {[1, 2, 3, 4, 5, 6, 7].map((k) => (
          <div key={k} aria-hidden className={`absolute inset-0 ${body} bg-[#c98d97]`} style={{ transform: `translateZ(${-k * 3}px)`, filter: `brightness(${1 - k * 0.04})` }} />
        ))}

        {/* top: shutter button, power, mode dial */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            shoot();
          }}
          aria-label="Press the shutter to take a snapshot"
          data-sk="Capture"
          className="group/shutter absolute -top-[6.5%] right-[12%] z-[3] h-[8%] w-[17%] outline-none [transform:translateZ(2px)]"
        >
          <span className="absolute inset-x-0 bottom-0 h-[55%] rounded-t-[30%] bg-gradient-to-b from-[#e7b9c0] to-[#c98d97]" />
          <motion.span
            key={fire}
            initial={{ y: 0 }}
            animate={{ y: ["0%", "42%", "0%"] }}
            transition={{ duration: 0.28 }}
            className="absolute inset-x-[10%] top-0 h-[70%] rounded-t-[40%] bg-[linear-gradient(180deg,#fff4f6,#e9c2c8_60%,#d8a4ac)] shadow-[inset_0_1px_1px_white,0_2px_3px_rgba(114,47,55,0.25)] group-hover/shutter:brightness-105 group-focus-visible/shutter:ring-2 group-focus-visible/shutter:ring-sk-cherry"
          />
        </button>
        <span aria-hidden className="absolute -top-[2.8%] right-[33%] h-[3.6%] w-[6%] rounded-t-md bg-gradient-to-b from-[#e3b0b8] to-[#c98d97] [transform:translateZ(1px)]" />
        <span aria-hidden className="absolute -top-[3.4%] left-[12%] h-[4.2%] w-[11%] rounded-t-[40%] bg-gradient-to-b from-[#f3d7db] to-[#cf98a0] [transform:translateZ(1px)]" />

        {/* body */}
        <div
          role="button"
          tabIndex={0}
          aria-label={`Take a snapshot${shots ? ` (${shots} taken)` : ""}`}
          data-sk="Capture"
          onClick={shoot}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), shoot())}
          className={`absolute inset-0 ${body} bg-[linear-gradient(150deg,#fbe6e9_0%,#efc6cc_42%,#dcaab2_100%)] shadow-[inset_0_2px_3px_rgba(255,255,255,0.95),inset_0_-8px_16px_rgba(140,70,85,0.22),0_50px_90px_-36px_rgba(114,47,55,0.55),0_18px_34px_-20px_rgba(80,56,45,0.5)] outline-none focus-visible:ring-2 focus-visible:ring-sk-cherry`}
        >
          <div aria-hidden className={`absolute inset-[2.4%] ${body} border border-white/50`} />
          {/* metallic trim */}
          <div aria-hidden className="absolute bottom-[4%] left-[5%] h-[1.4%] w-[63%] rounded-full bg-[linear-gradient(90deg,#d9b48d,#f6e3c8,#c39a6f,#f1dcc0)] opacity-80" />

          {/* screen */}
          <div className="absolute left-[5%] top-[9%] h-[79%] w-[63%] rounded-[5%/6%] bg-[#1b1416] p-[1.6%] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_2px_0_rgba(255,255,255,0.7)]">
            <div className="relative h-full w-full overflow-hidden rounded-[4%/5%] bg-black">
              {video ? (
                <video ref={vid} src={video} poster={poster || undefined} muted loop playsInline preload="metadata" aria-label={label || "Showreel"} className="absolute inset-0 h-full w-full object-cover object-[50%_32%]" />
              ) : null}
              <div aria-hidden className="pointer-events-none absolute inset-0 font-sksans text-[clamp(0.45rem,1vw,0.62rem)] tracking-[0.14em] text-white/90 [text-shadow:0_1px_2px_rgba(0,0,0,0.55)]">
                <span className="absolute left-[5%] top-[6%] flex items-center gap-1.5">
                  <span className="h-[0.7em] w-[0.7em] animate-pulse rounded-full bg-[#ff5a6e]" /> REC
                </span>
                <span className="absolute right-[5%] top-[6%]">✿ {String(shots).padStart(3, "0")}</span>
                <span className="absolute bottom-[6%] left-[5%] tabular-nums">{tc(time)}</span>
                <span className="absolute bottom-[6%] right-[5%]">SHOWREEL</span>
                {["left-[3%] top-[3%] border-l border-t", "right-[3%] top-[3%] border-r border-t", "left-[3%] bottom-[3%] border-l border-b", "right-[3%] bottom-[3%] border-r border-b"].map((c) => (
                  <span key={c} className={`absolute h-[9%] w-[7%] border-white/70 ${c}`} />
                ))}
                <span className="absolute left-1/2 top-1/2 h-[16%] w-[12%] -translate-x-1/2 -translate-y-1/2 border border-white/50" />
                <span className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(255,255,255,0.035)_50%)] bg-[length:100%_4px]" />
                <span className="absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.24)_0%,transparent_34%)]" />
              </div>
              {/* shutter curtains + flash */}
              <AnimatePresence>
                {fire > 0 && (
                  <motion.div key={fire} className="pointer-events-none absolute inset-0" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <motion.span className="absolute inset-x-0 top-0 h-1/2 bg-[#0d0a0b]" initial={{ y: "-100%" }} animate={{ y: ["-100%", "0%", "-100%"] }} transition={{ duration: 0.34, times: [0, 0.4, 1], ease: "easeInOut" }} />
                    <motion.span className="absolute inset-x-0 bottom-0 h-1/2 bg-[#0d0a0b]" initial={{ y: "100%" }} animate={{ y: ["100%", "0%", "100%"] }} transition={{ duration: 0.34, times: [0, 0.4, 1], ease: "easeInOut" }} />
                    <motion.span className="absolute inset-0 bg-white" initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 1, 0] }} transition={{ duration: 0.75, times: [0, 0.38, 0.45, 1] }} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* controls */}
          <div aria-hidden className="absolute right-[4.5%] top-[9%] flex h-[79%] w-[24%] flex-col items-center justify-between">
            <span className="flex w-full items-center justify-between">
              <span className="font-sksans text-[clamp(0.38rem,0.85vw,0.52rem)] uppercase tracking-[0.3em] text-[#8d5d64]">Sakura</span>
              <motion.span key={fire} initial={{ backgroundColor: "#7dd3a0" }} animate={{ backgroundColor: ["#ff8fa3", "#7dd3a0"] }} transition={{ duration: 1.2 }} className="h-[0.35rem] w-[0.35rem] rounded-full shadow-[0_0_4px_rgba(125,211,160,0.9)]" />
            </span>
            <span className="flex h-[11%] w-[72%] items-center justify-between rounded-full bg-gradient-to-b from-[#f7dde1] to-[#d6a5ad] px-[10%] font-sksans text-[clamp(0.38rem,0.85vw,0.52rem)] text-[#8d5d64] shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_1px_2px_rgba(114,47,55,0.3)]">
              <span>W</span>
              <span>T</span>
            </span>
            <motion.span
              key={`d${fire}`}
              animate={{ rotate: [0, 30, 0] }}
              transition={{ duration: 0.6 }}
              className="relative grid aspect-square w-[80%] place-items-center rounded-full bg-gradient-to-br from-[#fdecee] to-[#d29aa2] shadow-[0_3px_6px_rgba(114,47,55,0.35),inset_0_1px_2px_rgba(255,255,255,0.95)]"
            >
              <span className="absolute inset-[12%] rounded-full border-2 border-dashed border-[#b97f87]/60" />
              {["top-[4%] left-1/2 -translate-x-1/2", "bottom-[4%] left-1/2 -translate-x-1/2", "left-[4%] top-1/2 -translate-y-1/2", "right-[4%] top-1/2 -translate-y-1/2"].map((c) => (
                <span key={c} className={`absolute h-[6%] w-[6%] rounded-full bg-[#a86e77]/70 ${c}`} />
              ))}
              <span className="grid aspect-square w-[44%] place-items-center rounded-full bg-gradient-to-br from-[#f8e1e4] to-[#cd97a0] shadow-[inset_0_1px_2px_rgba(255,255,255,0.95),0_1px_2px_rgba(114,47,55,0.3)]">
                <span className="h-[20%] w-[20%] rounded-full bg-[#9c6870]" />
              </span>
            </motion.span>
            <span className="flex w-full justify-around">
              {["▶", "♡"].map((s) => (
                <span key={s} className="grid aspect-square w-[30%] place-items-center rounded-full bg-gradient-to-b from-[#f7dde1] to-[#d6a5ad] text-[clamp(0.38rem,0.85vw,0.58rem)] text-[#8d5d64] shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_1px_2px_rgba(114,47,55,0.3)]">
                  {s}
                </span>
              ))}
            </span>
            <span className="flex gap-[7%]">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className="h-[0.22rem] w-[0.22rem] rounded-full bg-[#b97f87]/60" />
              ))}
            </span>
          </div>
        </div>

        {/* print slot */}
        <span aria-hidden className="absolute -bottom-[0.6%] left-[20%] h-[1.6%] w-[44%] rounded-full bg-[#7d4a53]/70 blur-[0.5px] [transform:translateZ(1px)]" />

        {/* pearl wrist strap */}
        <svg aria-hidden viewBox="0 0 120 200" className="absolute -left-[9%] top-[28%] w-[16%] overflow-visible [transform:translateZ(-10px)]">
          <path d="M100 10 C 20 30, 10 120, 60 190" fill="none" stroke="#e9c9cd" strokeWidth="5" strokeLinecap="round" />
          {[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((t, i) => {
            const x = (1 - t) ** 3 * 100 + 3 * (1 - t) ** 2 * t * 20 + 3 * (1 - t) * t * t * 10 + t ** 3 * 60;
            const y = (1 - t) ** 3 * 10 + 3 * (1 - t) ** 2 * t * 30 + 3 * (1 - t) * t * t * 120 + t ** 3 * 190;
            return <circle key={i} cx={x} cy={y} r={i % 2 ? 7 : 9} fill={i % 2 ? "#fffaf5" : "#f6dde1"} stroke="#d9b3b7" strokeWidth="1" />;
          })}
        </svg>
      </div>
    );
  },
);
export default Camera;
