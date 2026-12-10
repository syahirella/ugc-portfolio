"use client";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform, useMotionTemplate } from "framer-motion";

/**
 * Opening: sakura petals fall from the top of the page and settle into the
 * name (about 3 seconds), then a breeze sweeps across from left to right,
 * scattering the petals and uncovering the main page behind them.
 */

const FORM_END = 3.0; // seconds: every petal has landed by now
const HOLD = 0.9; // seconds the finished name rests before the breeze
const GUST = 1.8; // seconds the breeze takes to cross the screen

const COLOURS = ["#F7BFCD", "#F2A0B4", "#FBD5DE", "#EF8AA3", "#FFE4EA"];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const smooth = (t: number) => t * t * (3 - 2 * t);
// The name's colours: matcha green on the left to strawberry pink on the right.
const nameColour = (t: number, jitter: number) => {
  const a = [104, 140, 76];
  const b = [214, 92, 124];
  const c = a.map((v, i) => Math.round(Math.min(255, lerp(v, b[i], t) + jitter)));
  return `rgb(${c.join(",")})`;
};

type P = {
  // where it lands (or NaN for petals that just drift through)
  tx: number; ty: number;
  sx: number; sy: number; // where it starts, above the page
  arrive: number; // seconds until it lands
  s: number; rot: number; spin: number; f: number; c: string; z: number;
  // after the breeze reaches it
  x: number; y: number; vx: number; vy: number; free: boolean; gone: boolean;
};

function Sky({
  name, gust, onFormed, onEmpty,
}: { name: string; gust: React.MutableRefObject<number>; onFormed: () => void; onEmpty: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const probe = useRef<HTMLSpanElement>(null);
  const cb = useRef({ onFormed, onEmpty });
  cb.current = { onFormed, onEmpty };

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    let raf = 0;
    let stopped = false;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = cv.clientWidth, h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const start = async () => {
      // Use the same font as the name on the page (whatever is picked in the editor).
      const cs = getComputedStyle(probe.current!);
      const size = Math.min(w * (w < 640 ? 0.2 : 0.15), 170);
      const font = `${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;
      try { await document.fonts.load(font, name); } catch { /* use what we have */ }
      if (stopped) return;

      // Draw the name off-screen and pick points inside the letters.
      const off = document.createElement("canvas");
      off.width = w; off.height = h;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      o.font = font;
      o.textAlign = "center";
      o.textBaseline = "middle";
      const cy = h * 0.45;
      o.fillText(name, w / 2, cy);
      const tw = o.measureText(name).width;
      const left = w / 2 - tw / 2;
      const img = o.getImageData(0, 0, w, h).data;
      const step = w < 640 ? 2.5 : 3;
      const pts: [number, number][] = [];
      for (let y = 0; y < h; y += step)
        for (let x = 0; x < w; x += step)
          if (img[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 140) pts.push([x + (Math.random() - 0.5) * step, y + (Math.random() - 0.5) * step]);
      const max = w < 640 ? 1500 : 3400;
      while (pts.length > max) pts.splice(Math.floor(Math.random() * pts.length), 1);

      const petal = (tx: number, ty: number, formed: boolean): P => {
        const z = 0.5 + Math.random() * 0.8;
        const sx = formed ? tx + (Math.random() - 0.5) * w * 0.5 : Math.random() * w * 1.1 - w * 0.05;
        // Petals higher up land a touch earlier, so the name builds from the top like falling snow.
        const arrive = formed ? 0.9 + Math.random() * (FORM_END - 1.2) + (ty / h) * 0.3 : 0;
        return {
          tx, ty, sx, sy: -20 - Math.random() * h * 0.5, arrive,
          s: formed ? 2.6 + Math.random() * 2.2 : 5 + z * 7,
          rot: Math.random() * Math.PI * 2, spin: (Math.random() - 0.5) * 0.08, f: Math.random() * Math.PI * 2,
          c: formed ? nameColour((tx - left) / Math.max(1, tw), (Math.random() - 0.5) * 40) : COLOURS[Math.floor(Math.random() * COLOURS.length)],
          z, x: sx, y: -40, vx: 0, vy: 0, free: !formed, gone: false,
        };
      };
      const ps = pts.map(([x, y]) => petal(x, y, true));
      // plus bigger petals drifting through the whole time, for atmosphere
      const drifters = Array.from({ length: w < 640 ? 45 : 90 }, () => petal(NaN, NaN, false));
      drifters.forEach((d) => { d.x = d.sx; d.y = d.sy; d.vy = 0.8 + d.z * 1.1; d.vx = (Math.random() - 0.3) * 0.4; });

      const draw = (x: number, y: number, s: number, r: number, f: number, c: string, a: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(r);
        ctx.scale(1, 0.5 + Math.abs(Math.cos(f)) * 0.5);
        ctx.globalAlpha = a;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(0, s);
        ctx.bezierCurveTo(-s, s * 0.35, -s * 0.8, -s * 0.75, -s * 0.18, -s);
        ctx.lineTo(0, -s * 0.74);
        ctx.lineTo(s * 0.18, -s);
        ctx.bezierCurveTo(s * 0.8, -s * 0.75, s, s * 0.35, 0, s);
        ctx.fill();
        ctx.restore();
      };

      const t0 = performance.now();
      let last = t0;
      let formedTold = false;
      let emptyTold = false;
      const tick = (now: number) => {
        const t = (now - t0) / 1000;
        const dt = Math.min(2.5, (now - last) / 16.7);
        last = now;
        ctx.clearRect(0, 0, w, h);
        const g = gust.current; // 0 → 1 as the breeze crosses
        // the breeze's leading edge, a little ahead of where the page is uncovered
        const front = (-0.45 + 1.5 * g + 0.5) * w;
        let alive = 0;

        for (const d of drifters) {
          if (d.gone) continue;
          d.f += 0.05 * dt;
          const push = d.x < front ? 9 * (0.6 + d.z) : 0;
          d.x += (d.vx + Math.sin(d.f) * 0.6 + push) * dt;
          d.y += (d.vy - (push ? 1 : 0)) * dt;
          d.rot += (d.spin + (push ? 0.08 : 0)) * dt;
          if (d.y > h + 30 || d.x > w + 40) {
            if (g > 0) { d.gone = true; continue; }
            d.y = -20; d.x = Math.random() * w * 1.1 - w * 0.05;
          }
          alive++;
          draw(d.x, d.y, d.s, d.rot, d.f, d.c, 0.45 + d.z * 0.35);
        }

        for (const p of ps) {
          if (p.gone) continue;
          if (!p.free) {
            const k = Math.min(1, t / p.arrive);
            const e = easeOut(k);
            // falling with a gentle sway that fades as it settles into place
            const sway = Math.sin(t * 2.2 + p.f) * 26 * (1 - e);
            p.x = lerp(p.sx, p.tx, e) + sway;
            p.y = lerp(p.sy, p.ty, smooth(k) * 0.35 + e * 0.65);
            if (k >= 1) {
              // landed: a tiny shimmer, as if breathing
              p.x = p.tx + Math.sin(t * 1.6 + p.f) * 0.6;
              p.y = p.ty + Math.cos(t * 1.3 + p.f) * 0.6;
            }
            p.rot += p.spin * (1 - e) * dt * 3;
            if (g > 0 && p.x < front) {
              // the breeze reaches it: off it goes, lifting and tumbling
              p.free = true;
              p.vx = 6 + Math.random() * 8;
              p.vy = -1.5 - Math.random() * 2.5;
            }
          } else {
            p.vx *= 1 + 0.02 * dt;
            p.vy += 0.06 * dt;
            p.x += p.vx * dt;
            p.y += (p.vy + Math.sin(p.f) * 0.8) * dt;
            p.f += 0.15 * dt;
            p.rot += 0.12 * dt;
            if (p.x > w + 30 || p.y > h + 30) { p.gone = true; continue; }
          }
          alive++;
          draw(p.x, p.y, p.s, p.rot, p.free ? p.f : p.f + t, p.c, 0.92);
        }

        if (!formedTold && t >= FORM_END) { formedTold = true; cb.current.onFormed(); }
        if (g >= 1 && !alive && !emptyTold) { emptyTold = true; cb.current.onEmpty(); }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    start();
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
    };
  }, [name, gust]);

  return (
    <>
      {/* invisible: only used to read which font the name uses */}
      <span
        ref={probe}
        aria-hidden
        className="pointer-events-none invisible absolute [font-family:var(--font-name),Georgia,serif] [font-style:var(--name-style,italic)] [font-weight:500]"
      >
        {name}
      </span>
      <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[201] h-full w-full" aria-hidden />
    </>
  );
}

export default function PetalNameOpening({ name, line }: { name: string; line?: string }) {
  const [phase, setPhase] = useState<"form" | "blow" | "done">("form");
  const [reduce, setReduce] = useState<boolean | null>(null);
  const [veilGone, setVeilGone] = useState(false);
  const [petalsGone, setPetalsGone] = useState(false);
  const gust = useRef(0);
  const g = useMotionValue(0);
  // The page is uncovered from left to right, just behind the breeze, with a wide soft edge.
  const edge = useTransform(g, [0, 1], [-45, 105]);
  const mask = useMotionTemplate`linear-gradient(100deg, transparent ${edge}%, #000 calc(${edge}% + 40%))`;

  useEffect(() => {
    const r = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduce(r);
    const html = document.documentElement;
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => (e.key === "Escape" || e.key === "Enter") && setPhase("blow");
    window.addEventListener("keydown", onKey);
    const t = r ? setTimeout(() => setPhase("blow"), 1500) : undefined;
    const safety = setTimeout(() => setPhase((p) => (p === "form" ? "blow" : p)), 8000);
    return () => {
      clearTimeout(t);
      clearTimeout(safety);
      window.removeEventListener("keydown", onKey);
      html.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (phase !== "blow") return;
    document.documentElement.style.overflow = "";
    const run = animate(g, 1, {
      duration: reduce ? 0.8 : GUST,
      ease: [0.45, 0, 0.25, 1],
      onUpdate: (v) => (gust.current = v),
      onComplete: () => setVeilGone(true),
    });
    const safety = setTimeout(() => setPetalsGone(true), (GUST + 2.5) * 1000);
    return () => {
      run.stop();
      clearTimeout(safety);
    };
  }, [phase, g, reduce]);

  useEffect(() => {
    if (veilGone && (petalsGone || reduce)) setPhase("done");
  }, [veilGone, petalsGone, reduce]);

  if (phase === "done") return null;
  const blowing = phase === "blow";

  return (
    <>
      <motion.div className="fixed inset-0 z-[200] overflow-hidden" style={{ WebkitMaskImage: mask, maskImage: mask }} role="presentation">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(45% 30% at 50% 45%, rgba(255,248,242,1) 0%, rgba(255,248,242,0) 100%), radial-gradient(70% 55% at 88% 0%, #F7C6D3 0%, rgba(247,198,211,0) 70%), radial-gradient(60% 50% at 6% 100%, #E3EDD3 0%, rgba(227,237,211,0) 70%), linear-gradient(180deg, #FDEFF2 0%, #FFF8F5 55%, #FBEAEE 100%)",
          }}
        />
        {/* Screen readers (and reduced motion) get the name as text. */}
        <h2 className={`absolute inset-x-0 top-[45%] -translate-y-1/2 text-center text-[min(15vw,170px)] leading-none [font-family:var(--font-name),Georgia,serif] [font-style:var(--name-style,italic)] [font-weight:500] text-[#c4527a] ${reduce ? "" : "sr-only"}`}>
          {name}
        </h2>
        {line && (
          <motion.p
            className="absolute inset-x-0 top-[calc(45%+min(11vw,120px))] text-center font-display text-lg italic text-[#6b4a52] sm:text-2xl"
            initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
            animate={blowing ? { opacity: 0, x: 240, filter: "blur(8px)" } : { opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={blowing ? { delay: 0.3, duration: 0.9, ease: "easeIn" } : { delay: FORM_END - 0.5, duration: 1, ease: [0.22, 1, 0.36, 1] }}
          >
            {line}
          </motion.p>
        )}
        {!blowing && (
          <motion.button
            type="button"
            data-no-chime
            onClick={() => setPhase("blow")}
            className="absolute bottom-[calc(1.75rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 rounded-full border border-[rgb(201_74_107/0.2)] bg-white/60 px-5 py-2.5 text-sm font-medium text-[#6b4a52] shadow-[0_10px_30px_-14px_rgba(107,74,82,0.5)] backdrop-blur transition hover:bg-white"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.8 }}
          >
            Enter ✿
          </motion.button>
        )}
      </motion.div>

      {reduce === false && !petalsGone && (
        <Sky name={name} gust={gust} onFormed={() => setTimeout(() => setPhase((p) => (p === "form" ? "blow" : p)), HOLD * 1000)} onEmpty={() => setPetalsGone(true)} />
      )}
    </>
  );
}
