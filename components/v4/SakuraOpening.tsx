"use client";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionTemplate, useMotionValue } from "framer-motion";

/**
 * Opening: a shower of sakura petals falls from the top, the name slowly
 * appears, then a breeze blows the petals and the letters away to the side
 * and the page is uncovered behind them, following the wind.
 */

const HOLD_MS = 4700; // time before the breeze starts
const soft = [0.22, 1, 0.36, 1] as const;
const COLOURS = ["#F7BFCD", "#F2A0B4", "#FBD5DE", "#EF8AA3", "#FFE4EA", "#F9C9D5"];

// ───────── petals (canvas, so there can be lots of them) ─────────
type Petal = { x: number; y: number; z: number; s: number; vy: number; vx: number; r: number; vr: number; f: number; c: string; gone: boolean };

function PetalShower({ wind, onEmpty }: { wind: React.MutableRefObject<number>; onEmpty: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const empty = useRef(onEmpty);
  empty.current = onEmpty;

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    let w = 0, h = 0, raf = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = () => {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    window.addEventListener("resize", size);

    const n = w < 640 ? 130 : 240;
    // z = depth: far petals are small, pale and slow; near ones big and quicker.
    const make = (top: boolean): Petal => {
      const z = 0.35 + Math.random() * 0.95;
      return {
        x: Math.random() * (w + 200) - 100,
        y: top ? -20 - Math.random() * 60 : -20 - Math.random() * h * 0.75,
        z,
        s: 5 + z * 9,
        vy: (1.0 + Math.random() * 1.0) * (0.6 + z * 0.7),
        vx: -0.15 + Math.random() * 0.35,
        r: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.05,
        f: Math.random() * Math.PI * 2,
        c: COLOURS[Math.floor(Math.random() * COLOURS.length)],
        gone: false,
      };
    };
    const ps = Array.from({ length: n }, () => make(false)).sort((a, b) => a.z - b.z);

    let last = performance.now();
    let told = false;
    const tick = (now: number) => {
      const dt = Math.min(2.5, (now - last) / 16.7);
      last = now;
      ctx.clearRect(0, 0, w, h);
      const g = wind.current;
      let alive = 0;
      for (const p of ps) {
        if (p.gone) continue;
        p.f += (0.045 + g * 0.01) * dt;
        p.x += (p.vx + Math.sin(p.f) * 0.55 * p.z + g * (0.6 + p.z)) * dt;
        p.y += (p.vy - g * 0.12 * Math.cos(p.f)) * dt;
        p.r += (p.vr + g * 0.012) * dt;
        if (p.y > h + 30 || p.x > w + 60) {
          if (g > 0.5) { p.gone = true; continue; } // the breeze carries them off for good
          Object.assign(p, make(true));
        }
        alive++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.scale(1, 0.45 + Math.abs(Math.cos(p.f)) * 0.55); // flutter
        ctx.globalAlpha = 0.45 + p.z * 0.45;
        ctx.fillStyle = p.c;
        const s = p.s;
        // a sakura petal: rounded, with the little notch at its tip
        ctx.beginPath();
        ctx.moveTo(0, s);
        ctx.bezierCurveTo(-s * 0.95, s * 0.35, -s * 0.75, -s * 0.75, -s * 0.18, -s * 0.95);
        ctx.lineTo(0, -s * 0.72);
        ctx.lineTo(s * 0.18, -s * 0.95);
        ctx.bezierCurveTo(s * 0.75, -s * 0.75, s * 0.95, s * 0.35, 0, s);
        ctx.fill();
        ctx.restore();
      }
      if (!alive && !told) { told = true; empty.current(); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, [wind]);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[201] h-full w-full" aria-hidden />;
}

// ───────── the opening ─────────
const mix = (t: number) => {
  const a = [95, 128, 68];
  const b = [196, 70, 104];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
};
// Fixed "random" drift for each letter, so server and browser agree.
const drift = (i: number) => ({
  x: 320 + i * 28 + ((i * 97) % 120),
  y: -60 + ((i * 53) % 120),
  rotate: 25 + ((i * 41) % 70),
});

export default function SakuraOpening({ name, line }: { name: string; line?: string }) {
  const [phase, setPhase] = useState<"fall" | "blow" | "done">("fall");
  const [reduce, setReduce] = useState(false);
  const [petalsGone, setPetalsGone] = useState(false);
  const [veilGone, setVeilGone] = useState(false);
  const wind = useRef(0);
  // The veil is uncovered from left to right, with a wide soft edge, like it's being blown away.
  const edge = useMotionValue(-45);
  const mask = useMotionTemplate`linear-gradient(100deg, transparent ${edge}%, #000 calc(${edge}% + 38%))`;

  useEffect(() => {
    const r = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduce(r);
    const html = document.documentElement;
    html.style.overflow = "hidden";
    const t = setTimeout(() => setPhase("blow"), r ? 1400 : HOLD_MS);
    const onKey = (e: KeyboardEvent) => (e.key === "Escape" || e.key === "Enter") && setPhase("blow");
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      html.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (phase !== "blow") return;
    document.documentElement.style.overflow = "";
    const gust = animate(0, 14, { duration: 1.6, ease: [0.5, 0, 0.75, 0], onUpdate: (v) => (wind.current = v) });
    const sweep = animate(edge, 105, {
      delay: reduce ? 0 : 0.55,
      duration: reduce ? 0.7 : 1.7,
      ease: [0.65, 0, 0.25, 1],
      onComplete: () => setVeilGone(true),
    });
    const safety = setTimeout(() => setPetalsGone(true), 4500); // never wait forever on a stray petal
    return () => {
      gust.stop();
      sweep.stop();
      clearTimeout(safety);
    };
  }, [phase, edge, reduce]);

  useEffect(() => {
    if (veilGone && (petalsGone || reduce)) setPhase("done");
  }, [veilGone, petalsGone, reduce]);

  if (phase === "done") return null;
  const blowing = phase === "blow";
  const letters = Array.from(name || "Welcome");
  const base = 1.7; // when the name starts to appear

  return (
    <>
      <motion.div
        className="fixed inset-0 z-[200] overflow-hidden"
        style={{ WebkitMaskImage: mask, maskImage: mask }}
        aria-hidden={blowing}
        role="presentation"
      >
        {/* a soft blush backdrop with a warm glow behind the name */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(42% 32% at 50% 46%, rgba(255,247,240,0.95) 0%, rgba(255,247,240,0) 100%), radial-gradient(70% 55% at 85% 0%, #F7C6D3 0%, rgba(247,198,211,0) 70%), radial-gradient(60% 50% at 8% 100%, #E3EDD3 0%, rgba(227,237,211,0) 70%), linear-gradient(180deg, #FDEFF2 0%, #FFF8F5 55%, #FBEAEE 100%)",
          }}
        />
        {!veilGone && (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <motion.p
              className="mb-3 text-[0.68rem] font-medium uppercase text-[#8a6470] sm:text-xs"
              initial={{ opacity: 0, letterSpacing: "0.7em" }}
              animate={blowing ? { opacity: 0, x: 180, filter: "blur(6px)" } : { opacity: 1, letterSpacing: "0.34em" }}
              transition={blowing ? { duration: 0.8, ease: "easeIn" } : { delay: base - 0.4, duration: 1.8, ease: soft }}
            >
              welcome to the world of
            </motion.p>
            <h2
              aria-label={name}
              className="px-[0.12em] pb-[0.18em] text-[clamp(3.4rem,14vw,8.6rem)] leading-none [font-family:var(--font-name),Georgia,serif] [font-style:var(--name-style,italic)] [font-weight:500] [letter-spacing:var(--name-tracking,-0.02em)]"
            >
              {letters.map((ch, i) => {
                const d = drift(i);
                return (
                  <motion.span
                    key={i}
                    aria-hidden
                    className="inline-block will-change-transform"
                    style={{ color: mix(letters.length > 1 ? i / (letters.length - 1) : 0) }}
                    initial={{ opacity: 0, y: -26, filter: "blur(14px)" }}
                    animate={
                      blowing
                        ? { opacity: 0, x: d.x, y: d.y, rotate: d.rotate, filter: "blur(10px)" }
                        : { opacity: 1, y: 0, filter: "blur(0px)" }
                    }
                    transition={
                      blowing
                        ? { delay: 0.1 + (letters.length - 1 - i) * 0.05, duration: 1.2, ease: [0.55, 0, 0.8, 0.4] }
                        : { delay: base + i * 0.13, duration: 1.4, ease: soft }
                    }
                  >
                    {ch === " " ? " " : ch}
                  </motion.span>
                );
              })}
            </h2>
            {line && (
              <motion.p
                className="mt-3 font-display text-lg italic text-[#6b4a52] sm:text-2xl"
                initial={{ opacity: 0, y: 10 }}
                animate={blowing ? { opacity: 0, x: 220, filter: "blur(8px)" } : { opacity: 1, y: 0 }}
                transition={blowing ? { delay: 0.35, duration: 0.9, ease: "easeIn" } : { delay: base + 0.4 + letters.length * 0.13, duration: 1.2, ease: soft }}
              >
                {line}
              </motion.p>
            )}
          </div>
        )}

        {!blowing && (
          <motion.button
            type="button"
            data-no-chime
            onClick={() => setPhase("blow")}
            className="absolute bottom-[calc(1.75rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 rounded-full border border-[rgb(201_74_107/0.2)] bg-white/60 px-5 py-2.5 text-sm font-medium text-[#6b4a52] shadow-[0_10px_30px_-14px_rgba(107,74,82,0.5)] backdrop-blur transition hover:bg-white"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.8 }}
          >
            Enter ✿
          </motion.button>
        )}
      </motion.div>

      {/* the petals sit above the veil, so they keep flying across the page as it appears */}
      {!reduce && !petalsGone && <PetalShower wind={wind} onEmpty={() => setPetalsGone(true)} />}
    </>
  );
}
