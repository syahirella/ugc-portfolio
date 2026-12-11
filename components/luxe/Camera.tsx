"use client";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export type CameraHandle = { snap: () => string | null };

const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  const f = Math.floor((s % 1) * 24);
  return `00:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
};

/** A little pink digital camera with the showreel playing on its screen. */
const Camera = forwardRef<CameraHandle, { video?: string | null; poster?: string | null; label?: string | null; onShutter?: () => void }>(
  function Camera({ video, poster, label, onShutter }, ref) {
    const vid = useRef<HTMLVideoElement>(null);
    const [time, setTime] = useState(0);
    const [flash, setFlash] = useState(0);

    useEffect(() => {
      const v = vid.current;
      if (!v) return;
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) v.play().catch(() => {});
      const id = setInterval(() => setTime(v.currentTime || 0), 1000 / 12);
      return () => clearInterval(id);
    }, [video]);

    useImperativeHandle(ref, () => ({
      snap() {
        setFlash((f) => f + 1);
        const v = vid.current;
        if (!v || !v.videoWidth) return poster || null;
        const c = document.createElement("canvas");
        const w = 360;
        const h = 300; // matches the screen's shape
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d");
        if (!ctx) return null;
        const vr = v.videoWidth / v.videoHeight;
        const sr = w / h;
        let sw = v.videoWidth;
        let sh = v.videoHeight;
        if (vr > sr) sw = sh * sr;
        else sh = sw / sr;
        const sx = (v.videoWidth - sw) / 2;
        const sy = (v.videoHeight - sh) * 0.3;
        ctx.drawImage(v, sx, sy, sw, sh, 0, 0, w, h);
        try {
          return c.toDataURL("image/jpeg", 0.85);
        } catch {
          return poster || null;
        }
      },
    }));

    return (
      <div
        data-lx="Snap"
        role="button"
        tabIndex={0}
        aria-label="Take a snapshot"
        onClick={onShutter}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onShutter?.())}
        className="group relative aspect-[1.52] w-full select-none outline-none [transform-style:preserve-3d]"
      >
        {/* shutter + power on the top edge */}
        <span aria-hidden className="absolute -top-[3.2%] right-[14%] h-[5%] w-[15%] rounded-t-[10px] bg-gradient-to-b from-[#f3d3d7] to-[#d7a4ab] shadow-inner transition-transform duration-150 group-active:translate-y-[30%]" />
        <span aria-hidden className="absolute -top-[2%] right-[34%] h-[3%] w-[6%] rounded-t-md bg-[#cf9aa1]" />

        {/* body */}
        <div className="absolute inset-0 rounded-[7%/10%] bg-[linear-gradient(150deg,#f8e1e4_0%,#ebc3c8_45%,#dcabb1_100%)] shadow-[inset_0_2px_3px_rgba(255,255,255,0.9),inset_0_-6px_14px_rgba(140,80,90,0.25),0_40px_80px_-30px_rgba(110,60,70,0.55),0_14px_30px_-18px_rgba(110,60,70,0.5)]" />
        <div aria-hidden className="absolute inset-[2.5%] rounded-[6%/9%] border border-white/45" />

        {/* screen */}
        <div className="absolute left-[5%] top-[9%] h-[82%] w-[63%] rounded-[5%/6%] bg-[#1c1617] p-[1.6%] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_2px_0_rgba(255,255,255,0.6)]">
          <div className="relative h-full w-full overflow-hidden rounded-[4%/5%] bg-black">
            {video ? (
              <video ref={vid} src={video} poster={poster || undefined} muted loop playsInline preload="auto" aria-label={label || "Showreel"} className="absolute inset-0 h-full w-full object-cover object-[50%_30%]" />
            ) : (
              poster && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
              )
            )}
            {/* viewfinder */}
            <div aria-hidden className="pointer-events-none absolute inset-0 font-lxsans text-[clamp(0.45rem,1.1vw,0.66rem)] tracking-[0.15em] text-white/90 [text-shadow:0_1px_2px_rgba(0,0,0,0.5)]">
              <span className="absolute left-[5%] top-[6%] flex items-center gap-1.5">
                <span className="h-[0.7em] w-[0.7em] animate-pulse rounded-full bg-[#ff5a6e]" /> REC
              </span>
              <span className="absolute right-[5%] top-[6%] flex items-center gap-1">
                HD
                <span className="ml-1 inline-block h-[0.8em] w-[1.6em] rounded-[2px] border border-white/90 p-[1px]">
                  <span className="block h-full w-3/4 bg-white/90" />
                </span>
              </span>
              <span className="absolute bottom-[6%] left-[5%] tabular-nums">{fmt(time)}</span>
              <span className="absolute bottom-[6%] right-[5%]">✦ F2.8</span>
              {["left-[3%] top-[3%] border-l border-t", "right-[3%] top-[3%] border-r border-t", "left-[3%] bottom-[3%] border-l border-b", "right-[3%] bottom-[3%] border-r border-b"].map((c) => (
                <span key={c} className={`absolute h-[9%] w-[7%] border-white/70 ${c}`} />
              ))}
              <span className="absolute left-1/2 top-1/2 h-[14%] w-[11%] -translate-x-1/2 -translate-y-1/2 border border-white/50 transition-transform duration-300 group-hover:scale-75" />
              <span className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(255,255,255,0.04)_50%)] bg-[length:100%_4px]" />
              <span className="absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.22)_0%,transparent_35%)]" />
            </div>
            <AnimatePresence>
              {flash > 0 && (
                <motion.span key={flash} className="absolute inset-0 bg-white" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.6 }} />
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* controls */}
        <div aria-hidden className="absolute right-[4.5%] top-[9%] flex h-[82%] w-[24%] flex-col items-center justify-between">
          <span className="font-lxsans text-[clamp(0.4rem,0.9vw,0.55rem)] uppercase tracking-[0.35em] text-[#8d5d64]">Digital</span>
          <span className="flex h-[11%] w-[70%] items-center justify-between rounded-full bg-gradient-to-b from-[#f6dade] to-[#d8a8ae] px-[10%] font-lxsans text-[clamp(0.4rem,0.9vw,0.55rem)] text-[#8d5d64] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_1px_2px_rgba(120,60,70,0.3)]">
            <span>W</span>
            <span>T</span>
          </span>
          <span className="relative grid aspect-square w-[78%] place-items-center rounded-full bg-gradient-to-br from-[#fbe8ea] to-[#d39aa2] shadow-[0_3px_6px_rgba(120,60,70,0.35),inset_0_1px_2px_rgba(255,255,255,0.9)] transition-transform duration-700 group-hover:rotate-90">
            <span className="absolute inset-[12%] rounded-full border-2 border-dashed border-[#b97f87]/60" />
            <span className="grid aspect-square w-[42%] place-items-center rounded-full bg-gradient-to-br from-[#f7dfe2] to-[#cf9aa1] shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_1px_2px_rgba(120,60,70,0.3)]">
              <span className="h-[18%] w-[18%] rounded-full bg-[#9c6870]" />
            </span>
          </span>
          <span className="flex w-full justify-around">
            {["▶", "♡"].map((s) => (
              <span key={s} className="grid aspect-square w-[30%] place-items-center rounded-full bg-gradient-to-b from-[#f6dade] to-[#d8a8ae] text-[clamp(0.4rem,0.9vw,0.6rem)] text-[#8d5d64] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_1px_2px_rgba(120,60,70,0.3)]">
                {s}
              </span>
            ))}
          </span>
          <span className="flex gap-[6%]">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="h-[0.25rem] w-[0.25rem] rounded-full bg-[#b97f87]/60" />
            ))}
          </span>
        </div>

        {/* wrist strap with pearls */}
        <svg aria-hidden viewBox="0 0 120 200" className="absolute -left-[9%] top-[30%] w-[16%] overflow-visible">
          <path d="M100 10 C 20 30, 10 120, 60 190" fill="none" stroke="#e7c6ca" strokeWidth="5" strokeLinecap="round" />
          {[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((t, i) => {
            const x = (1 - t) ** 3 * 100 + 3 * (1 - t) ** 2 * t * 20 + 3 * (1 - t) * t * t * 10 + t ** 3 * 60;
            const y = (1 - t) ** 3 * 10 + 3 * (1 - t) ** 2 * t * 30 + 3 * (1 - t) * t * t * 120 + t ** 3 * 190;
            return <circle key={i} cx={x} cy={y} r={i % 2 ? 7 : 9} fill={i % 2 ? "#fff8f2" : "#f3d9dc"} stroke="#d9b3b7" strokeWidth="1" />;
          })}
          <path d="M60 190 l -10 18 l 20 0 z" fill="#d7a4ab" />
        </svg>
      </div>
    );
  },
);
export default Camera;
