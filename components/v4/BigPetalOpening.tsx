"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

/**
 * Opening: sakura petals drift down at different depths while the name
 * appears. Then one large petal tumbles down towards the viewer in 3D; as it
 * passes in front of the screen it covers everything for a moment, and when
 * it falls away the main page is there behind it.
 */

const SCENE_S = 3.4; // seconds before the big petal falls
const FALL_S = 2.2; // how long the big petal takes to pass
const COVER_AT = 0.5; // fraction of the fall when the petal fills the screen
const soft = [0.22, 1, 0.36, 1] as const;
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
    const n = w < 640 ? 70 : 130;
    const make = (fresh: boolean) => {
      const z = 0.3 + Math.random() * 1.1; // depth: small & slow far away, big & quick up close
      return {
        x: Math.random() * (w + 160) - 80,
        y: fresh ? -30 - Math.random() * 80 : -30 - Math.random() * h * 0.9,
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
      transition={{ duration: 1.8, ease: "easeOut" }}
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

const mix = (t: number) => {
  const a = [95, 128, 68];
  const b = [196, 70, 104];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
};

export default function BigPetalOpening({ name, line }: { name: string; line?: string }) {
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
    const t = setTimeout(() => setPhase("done"), (reduce ? 0.6 : FALL_S * (1 - COVER_AT) + 1.8) * 1000);
    return () => clearTimeout(t);
  }, [phase, reduce]);

  if (phase === "done") return null;
  const letters = Array.from(name || "Welcome");
  const base = 0.7;

  return (
    <>
      {/* the opening scene; removed while the big petal covers the screen */}
      {!covered && (
        <motion.div
          className="fixed inset-0 z-[200] overflow-hidden"
          role="presentation"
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
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
            animate={phase === "fall" ? { scale: 0.94, opacity: 0.75, filter: "blur(3px)" } : {}}
            transition={{ duration: FALL_S * COVER_AT, ease: "easeIn" }}
          >
            <motion.p
              className="mb-3 text-[0.68rem] font-medium uppercase text-[#8a6470] sm:text-xs"
              initial={{ opacity: 0, letterSpacing: "0.7em" }}
              animate={{ opacity: 1, letterSpacing: "0.34em" }}
              transition={{ delay: base - 0.3, duration: 1.8, ease: soft }}
            >
              welcome to the world of
            </motion.p>
            <h2
              aria-label={name}
              className="px-[0.12em] pb-[0.18em] text-[clamp(3.4rem,14vw,8.6rem)] leading-none [font-family:var(--font-name),Georgia,serif] [font-style:var(--name-style,italic)] [font-weight:500] [letter-spacing:var(--name-tracking,-0.02em)]"
            >
              {letters.map((ch, i) => (
                <motion.span
                  key={i}
                  aria-hidden
                  className="inline-block"
                  style={{ color: mix(letters.length > 1 ? i / (letters.length - 1) : 0) }}
                  initial={{ opacity: 0, y: -22, filter: "blur(12px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: base + i * 0.1, duration: 1.3, ease: soft }}
                >
                  {ch === " " ? " " : ch}
                </motion.span>
              ))}
            </h2>
            {line && (
              <motion.p
                className="mt-3 font-display text-lg italic text-[#6b4a52] sm:text-2xl"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: base + 0.5 + letters.length * 0.1, duration: 1.1, ease: soft }}
              >
                {line}
              </motion.p>
            )}
          </motion.div>
          {phase === "scene" && (
            <motion.button
              type="button"
              data-no-chime
              onClick={() => setPhase("fall")}
              className="absolute bottom-[calc(1.75rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 rounded-full border border-[rgb(201_74_107/0.2)] bg-white/60 px-5 py-2.5 text-sm font-medium text-[#6b4a52] shadow-[0_10px_30px_-14px_rgba(107,74,82,0.5)] backdrop-blur transition hover:bg-white"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.8 }}
            >
              Enter ✿
            </motion.button>
          )}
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
