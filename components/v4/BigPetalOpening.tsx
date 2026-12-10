"use client";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionTemplate, useMotionValue, useTransform } from "framer-motion";

/**
 * Opening (about 3 seconds): sakura petals drift down at different depths
 * while one big petal floats down from the top, drifting softly left and right like
 * a real falling petal. Everything above it softly turns into the main page,
 * like a gradient following it down the screen.
 */

const START_S = 0.3; // a moment of falling petals before the big one appears

// Every visit the big petal takes a different, gentle path down.
type Path = { swings: number; amp: number; dir: number; offset: number; phase: number; tilt: number; spin: number; dur: number };
const randomPath = (): Path => ({
  swings: 2.2 + Math.random() * 1.6, // how many times it drifts side to side
  amp: 12 + Math.random() * 12, // how far it drifts (vw)
  dir: Math.random() < 0.5 ? -1 : 1, // drifts left or right first
  offset: (Math.random() - 0.5) * 24, // where across the screen it falls (vw)
  phase: Math.random() * 0.6,
  tilt: (Math.random() - 0.5) * 24, // its resting angle
  spin: 0.8 + Math.random() * 0.8, // how much it turns over as it flutters
  dur: 3.0 + Math.random() * 0.5, // seconds to fall the whole screen
});
const still: Path = { swings: 3, amp: 18, dir: 1, offset: 0, phase: 0, tilt: 0, spin: 1, dur: 3.2 };
const COLOURS = ["#F7BFCD", "#F2A0B4", "#FBD5DE", "#EF8AA3", "#FFE4EA", "#F9C9D5"];

// ───────── the small petals, drawn on a canvas so there can be many ─────────
function Drift({ fading }: { fading: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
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
    const n = w < 640 ? 95 : 170;
    const make = (fresh: boolean) => {
      const z = 0.3 + Math.random() * 1.1; // depth: small & slow far away, big & quick up close
      return {
        x: Math.random() * (w + 160) - 80,
        // the opening is short, so the shower is already under way at the top of the page
        y: fresh ? -30 - Math.random() * 80 : -h * 0.35 + Math.random() * h * 0.75,
        z, s: 4 + z * 9,
        vy: (0.8 + Math.random() * 0.8) * (0.5 + z * 0.7),
        vx: -0.1 + Math.random() * 0.3,
        r: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.05,
        f: Math.random() * Math.PI * 2,
        c: COLOURS[Math.floor(Math.random() * COLOURS.length)],
      };
    };
    const ps = Array.from({ length: n }, () => make(false)).sort((a, b) => a.z - b.z);
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(2.5, (now - last) / 16.7);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.f += 0.045 * dt;
        p.x += (p.vx + Math.sin(p.f) * 0.5 * p.z) * dt;
        p.y += p.vy * dt;
        p.r += p.vr * dt;
        if (p.y > h + 30) Object.assign(p, make(true));
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.scale(1, 0.45 + Math.abs(Math.cos(p.f)) * 0.55);
        ctx.globalAlpha = 0.4 + Math.min(1, p.z) * 0.5;
        ctx.fillStyle = p.c;
        const s = p.s;
        ctx.beginPath();
        ctx.moveTo(0, s);
        ctx.bezierCurveTo(-s, s * 0.35, -s * 0.8, -s * 0.75, -s * 0.18, -s);
        ctx.lineTo(0, -s * 0.74);
        ctx.lineTo(s * 0.18, -s);
        ctx.bezierCurveTo(s * 0.8, -s * 0.75, s, s * 0.35, 0, s);
        ctx.fill();
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, []);
  return (
    <motion.canvas
      ref={ref}
      className="pointer-events-none fixed inset-0 z-[201] h-full w-full"
      aria-hidden
      animate={{ opacity: fading ? 0 : 1 }}
      transition={{ duration: 0.9, ease: "easeOut" }}
    />
  );
}

// ───────── the big petal ─────────
function BigPetal() {
  return (
    <svg viewBox="-100 -120 200 240" className="h-full w-full overflow-visible" aria-hidden>
      <defs>
        <radialGradient id="bp-body" cx="0.5" cy="0.92" r="0.95">
          <stop offset="0" stopColor="#E77E9A" />
          <stop offset="0.35" stopColor="#F3A9BC" />
          <stop offset="0.75" stopColor="#F9CCD7" />
          <stop offset="1" stopColor="#FDE3EA" />
        </radialGradient>
        <linearGradient id="bp-sheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* a sakura petal: soft rounded body, little notch at the tip */}
      <path
        id="bp-shape"
        d="M0 118 C -70 88 -104 10 -92 -52 C -84 -96 -46 -118 -16 -114 L 0 -92 L 16 -114 C 46 -118 84 -96 92 -52 C 104 10 70 88 0 118 Z"
        fill="url(#bp-body)"
      />
      <path d="M0 118 C -70 88 -104 10 -92 -52 C -84 -96 -46 -118 -16 -114 L 0 -92 L 16 -114 C 46 -118 84 -96 92 -52 C 104 10 70 88 0 118 Z" fill="url(#bp-sheen)" />
      {/* delicate veins */}
      <g stroke="#E58AA2" strokeWidth="0.8" fill="none" opacity="0.45" strokeLinecap="round">
        <path d="M0 112 C -2 60 -1 0 0 -88" />
        <path d="M0 90 C -20 50 -40 0 -52 -60" />
        <path d="M0 90 C 20 50 40 0 52 -60" />
        <path d="M0 100 C -36 70 -64 20 -76 -30" />
        <path d="M0 100 C 36 70 64 20 76 -30" />
      </g>
    </svg>
  );
}


export default function BigPetalOpening() {
  const [reduce, setReduce] = useState<boolean | null>(null);
  const [fading, setFading] = useState(false);
  const [done, setDone] = useState(false);
  const fall = useMotionValue(0); // 0 → 1 from top to bottom of the screen
  const path = useRef<Path>(still);

  // The big petal's path: it floats down, drifting softly from side to side like a real petal.
  // At the end of each drift it slows and lifts a touch, then glides back the other way.
  const a = (t: number) => (t * path.current.swings + path.current.phase) * Math.PI;
  const y = useTransform(fall, (t) => `${-22 + t * 140 - Math.abs(Math.sin(a(t))) * 3}vh`);
  const x = useTransform(fall, (t) => {
    const p = path.current;
    return `${p.offset * (1 - t * 0.5) + p.dir * Math.sin(a(t)) * p.amp * (1 - t * 0.3)}vw`;
  });
  const rotateZ = useTransform(fall, (t) => path.current.tilt - path.current.dir * Math.cos(a(t)) * 24);
  const rotateY = useTransform(fall, (t) => Math.sin(a(t) * 1.5) * 18 * path.current.spin);
  const rotateX = useTransform(fall, (t) => 30 + Math.cos(a(t)) * 14 * path.current.spin);
  const scale = useTransform(fall, [0, 0.5, 1], [0.9, 1.05, 1.15]);

  // The page appears above the petal, blending through a soft gradient just behind it.
  const edge = useTransform(fall, (t) => -30 + t * 150);
  const mask = useMotionTemplate`linear-gradient(180deg, transparent calc(${edge}% - 22%), #000 calc(${edge}% + 10%))`;

  useEffect(() => {
    const r = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    path.current = randomPath();
    setReduce(r);
    const html = document.documentElement;
    html.style.overflow = "hidden";
    const run = animate(fall, 1, {
      delay: r ? 0.2 : START_S,
      duration: r ? 0.9 : path.current.dur,
      ease: [0.37, 0, 0.63, 1], // soft start and soft finish
      onUpdate: (v) => {
        if (v > 0.55) html.style.overflow = "";
        if (v > 0.8) setFading(true);
      },
      onComplete: () => setTimeout(() => setDone(true), 700),
    });
    const skip = () => run.complete();
    window.addEventListener("keydown", skip);
    return () => {
      run.stop();
      window.removeEventListener("keydown", skip);
      html.style.overflow = "";
    };
  }, [fall]);

  if (done) return null;

  return (
    <>
      {/* the blush veil over the page, melting away from the top as the petal falls */}
      <motion.div
        className="fixed inset-0 z-[200]"
        role="presentation"
        data-no-chime
        onClick={() => animate(fall, 1, { duration: 0.6, ease: "easeOut" })}
        style={{
          WebkitMaskImage: mask,
          maskImage: mask,
          background:
            "radial-gradient(45% 32% at 50% 46%, rgba(255,248,242,1) 0%, rgba(255,248,242,0) 100%), radial-gradient(70% 55% at 88% 0%, #F7C6D3 0%, rgba(247,198,211,0) 70%), radial-gradient(60% 50% at 6% 100%, #E3EDD3 0%, rgba(227,237,211,0) 70%), linear-gradient(180deg, #FDEFF2 0%, #FFF8F5 55%, #FBEAEE 100%)",
        }}
      />

      {reduce === false && <Drift fading={fading} />}

      {/* the big petal */}
      {reduce === false && (
        <div className="pointer-events-none fixed inset-0 z-[202] overflow-hidden [perspective:900px]" aria-hidden>
          <motion.div
            className="absolute left-1/2 top-0 h-[clamp(190px,34vmin,330px)] w-[clamp(160px,29vmin,280px)] [transform-style:preserve-3d]"
            style={{
              x, y, rotateZ, rotateY, rotateX, scale,
              marginLeft: "calc(clamp(160px, 29vmin, 280px) / -2)",
              marginTop: "calc(clamp(190px, 34vmin, 330px) / -2)",
              filter: "drop-shadow(0 26px 28px rgba(150,60,90,0.28))",
            }}
          >
            <BigPetal />
          </motion.div>
        </div>
      )}
    </>
  );
}
