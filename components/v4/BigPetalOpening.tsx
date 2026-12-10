"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

/**
 * Opening (about 3 seconds): sakura petals drift down at different depths. Then one large petal tumbles down towards the viewer in 3D; as it
 * passes in front of the screen it covers everything for a moment, and when
 * it falls away the main page is there behind it.
 */

const SCENE_S = 1.4; // seconds of falling petals before the big petal
const FALL_S = 1.6; // how long the big petal takes to pass (whole opening ≈ 3s)
const COVER_AT = 0.5; // fraction of the fall when the petal fills the screen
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
  const [phase, setPhase] = useState<"scene" | "fall" | "after" | "done">("scene");
  const [reduce, setReduce] = useState<boolean | null>(null);
  const covered = phase === "after" || phase === "done";

  useEffect(() => {
    const r = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduce(r);
    const html = document.documentElement;
    html.style.overflow = "hidden";
    const t = setTimeout(() => setPhase((p) => (p === "scene" ? "fall" : p)), (r ? 1.4 : SCENE_S) * 1000);
    const onKey = (e: KeyboardEvent) => (e.key === "Escape" || e.key === "Enter") && setPhase((p) => (p === "scene" ? "fall" : p));
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      html.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (phase !== "fall") return;
    // The moment the petal fills the screen, the opening scene is swapped for the page.
    const t1 = setTimeout(() => {
      setPhase("after");
      document.documentElement.style.overflow = "";
    }, (reduce ? 0.6 : FALL_S * COVER_AT) * 1000);
    return () => clearTimeout(t1);
  }, [phase, reduce]);

  useEffect(() => {
    if (phase !== "after") return;
    const t = setTimeout(() => setPhase("done"), (reduce ? 0.6 : FALL_S * (1 - COVER_AT) + 0.4) * 1000);
    return () => clearTimeout(t);
  }, [phase, reduce]);

  if (phase === "done") return null;

  return (
    <>
      {/* the opening scene; removed while the big petal covers the screen */}
      {!covered && (
        <motion.div
          className="fixed inset-0 z-[200] overflow-hidden"
          role="presentation"
          data-no-chime
          onClick={() => setPhase((p) => (p === "scene" ? "fall" : p))}
          animate={reduce && phase === "fall" ? { opacity: 0 } : { opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(45% 32% at 50% 46%, rgba(255,248,242,1) 0%, rgba(255,248,242,0) 100%), radial-gradient(70% 55% at 88% 0%, #F7C6D3 0%, rgba(247,198,211,0) 70%), radial-gradient(60% 50% at 6% 100%, #E3EDD3 0%, rgba(227,237,211,0) 70%), linear-gradient(180deg, #FDEFF2 0%, #FFF8F5 55%, #FBEAEE 100%)",
            }}
          />
        </motion.div>
      )}

      {reduce === false && <Drift fading={covered} />}

      {/* the big petal, tumbling towards the viewer in 3D */}
      {reduce === false && phase !== "scene" && (
        <div className="pointer-events-none fixed inset-0 z-[202] overflow-hidden [perspective:1100px]" aria-hidden>
          <motion.div
            className="absolute left-1/2 top-1/2 h-[72vmax] w-[60vmax] [transform-style:preserve-3d]"
            style={{ marginLeft: "-30vmax", marginTop: "-36vmax", filter: "drop-shadow(0 40px 60px rgba(150,60,90,0.28))" }}
            initial={{ x: "30vw", y: "-90vh", scale: 0.2, rotateZ: -40, rotateX: 60, rotateY: -45 }}
            animate={{
              x: ["30vw", "12vw", "0vw", "-6vw", "-45vw"],
              y: ["-90vh", "-42vh", "4vh", "22vh", "215vh"],
              scale: [0.2, 0.9, 2.3, 2.4, 2.7],
              rotateZ: [-40, -22, -6, 6, 38],
              rotateX: [60, 36, 8, -4, -58],
              rotateY: [-45, -22, -3, 8, 34],
            }}
            transition={{ duration: FALL_S, times: [0, 0.28, COVER_AT, COVER_AT + 0.08, 1], ease: [0.45, 0, 0.35, 1] }}
          >
            <BigPetal />
          </motion.div>
        </div>
      )}
    </>
  );
}
