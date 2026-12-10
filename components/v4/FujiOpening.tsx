"use client";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionTemplate, useMotionValue } from "framer-motion";

/**
 * Opening scene: a pastel Mount Fuji at dawn, sakura petals drifting down from
 * the top, then the name slowly appears. To enter, a gust of wind sweeps the
 * petals, the camera glides towards Fuji, and the scene opens from the centre
 * onto the portfolio.
 */

const HOLD_MS = 4600; // time on the scene before the transition starts
const EXIT_S = 1.9; // length of the transition
const soft = [0.22, 1, 0.36, 1] as const;
const glide = [0.7, 0, 0.2, 1] as const;

// ───────── the scenery (all layers share one 1600×1000 frame) ─────────
const frame = { viewBox: "0 0 1600 1000", preserveAspectRatio: "xMidYMid slice", className: "absolute inset-0 h-full w-full" };

function Sky() {
  return (
    <svg {...frame} aria-hidden>
      <defs>
        <linearGradient id="fj-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9C6DA" />
          <stop offset="0.35" stopColor="#F6D3DC" />
          <stop offset="0.62" stopColor="#FCE3D9" />
          <stop offset="0.8" stopColor="#FFF1E6" />
        </linearGradient>
        <radialGradient id="fj-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFF6EC" />
          <stop offset="0.35" stopColor="#FFE6D6" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFE6D6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="1000" fill="url(#fj-sky)" />
      <circle cx="990" cy="300" r="260" fill="url(#fj-sun)" />
      <circle cx="990" cy="300" r="56" fill="#FFF7EF" opacity="0.9" />
      {/* soft clouds */}
      <g fill="#FFFFFF" opacity="0.45">
        <ellipse cx="300" cy="230" rx="210" ry="26" />
        <ellipse cx="420" cy="205" rx="130" ry="22" />
        <ellipse cx="1320" cy="180" rx="190" ry="22" />
        <ellipse cx="1220" cy="160" rx="110" ry="18" />
      </g>
    </svg>
  );
}

function Fuji() {
  return (
    <svg {...frame} aria-hidden>
      <defs>
        <linearGradient id="fj-mtn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B7B3D6" />
          <stop offset="0.55" stopColor="#C9C1DE" />
          <stop offset="1" stopColor="#E7D6E4" />
        </linearGradient>
        <linearGradient id="fj-shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8F8DBD" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="#8F8DBD" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="fj-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D9C8E0" />
          <stop offset="1" stopColor="#F2DCE4" />
        </linearGradient>
      </defs>
      {/* distant ridges */}
      <path d="M0 760 C 180 700 320 690 470 720 S 760 700 900 735 S 1250 690 1400 715 S 1560 720 1600 710 L1600 1000 L0 1000 Z" fill="url(#fj-far)" />
      <g transform="translate(0 70)">
      {/* the mountain */}
      <path d="M150 830 C 380 760 560 560 712 352 Q 742 318 770 322 L 830 322 Q 858 318 888 352 C 1040 560 1220 760 1450 830 Z" fill="url(#fj-mtn)" />
      <path d="M150 830 C 380 760 560 560 712 352 Q 742 318 770 322 L 800 322 L 800 830 Z" fill="url(#fj-shade)" />
      {/* snow cap with a soft, uneven edge */}
      <path
        d="M712 352 Q 742 318 770 322 L 830 322 Q 858 318 888 352 C 920 396 948 436 978 474 L 952 462 L 936 492 L 910 452 L 888 486 L 866 446 L 846 500 L 826 450 L 800 492 L 778 448 L 754 494 L 736 452 L 712 486 L 690 452 L 664 470 L 646 478 C 668 436 690 396 712 352 Z"
        fill="#FFFFFF"
      />
      <path d="M770 322 L 800 322 L 800 492 L 778 448 L 754 494 L 736 452 L 712 486 L 690 452 L 664 470 L 646 478 C 690 410 730 360 770 322 Z" fill="#E9E6F5" opacity="0.7" />
      </g>
    </svg>
  );
}

function Mist() {
  return (
    <svg {...frame} aria-hidden>
      <defs>
        <filter id="fj-blur" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <linearGradient id="fj-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F7E3E8" stopOpacity="0" />
          <stop offset="0.35" stopColor="#E8EFD9" />
          <stop offset="1" stopColor="#CFE0BA" />
        </linearGradient>
      </defs>
      <g filter="url(#fj-blur)" fill="#FFFFFF">
        <ellipse className="fj-drift" cx="560" cy="770" rx="520" ry="46" opacity="0.85" />
        <ellipse className="fj-drift fj-drift-2" cx="1180" cy="800" rx="560" ry="52" opacity="0.8" />
        <ellipse cx="800" cy="860" rx="900" ry="60" opacity="0.7" />
      </g>
      {/* soft matcha hills in front */}
      <path d="M0 900 C 200 850 380 850 560 880 S 900 900 1080 870 S 1420 850 1600 880 L1600 1000 L0 1000 Z" fill="url(#fj-ground)" />
      <path d="M0 950 C 260 910 520 920 760 945 S 1260 930 1600 950 L1600 1000 L0 1000 Z" fill="#B9D19C" opacity="0.55" />
    </svg>
  );
}

// Sakura branches framing the top corners, with clusters of blossoms.
const blossoms = (pts: [number, number][], seed: number) =>
  pts.flatMap(([x, y], i) =>
    Array.from({ length: 5 }, (_, k) => {
      const a = (seed + i * 2.3 + k * 1.7) % (Math.PI * 2);
      const d = 8 + ((i * 7 + k * 11) % 26);
      return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: 9 + ((i + k * 3) % 8), c: ["#F7BFCD", "#F2A0B4", "#FBD5DE", "#EF8AA3"][(i + k) % 4] };
    })
  );
const LEFT = blossoms([[60, 120], [150, 90], [240, 150], [330, 110], [410, 175], [190, 230], [110, 210], [470, 120], [300, 250], [40, 300]], 0.4);
const RIGHT = blossoms([[1540, 140], [1450, 100], [1370, 170], [1290, 120], [1210, 190], [1420, 250], [1500, 300], [1130, 140]], 1.1);

// Each branch is its own corner piece, so it stays in view on phones too.
function Corner({ side }: { side: "left" | "right" }) {
  const left = side === "left";
  const dots = left ? LEFT : RIGHT;
  return (
    <svg
      viewBox={left ? "-20 0 540 340" : "1080 0 540 340"}
      preserveAspectRatio={left ? "xMinYMin meet" : "xMaxYMin meet"}
      className={`absolute top-0 ${left ? "left-0" : "right-0"} w-[60vw] sm:w-[27vw]`}
      aria-hidden
    >
      <g stroke="#6B4A45" strokeLinecap="round" fill="none">
        {left ? (
          <>
            <path d="M-20 60 C 120 90 260 120 480 130" strokeWidth="14" />
            <path d="M150 100 C 200 160 240 200 300 250" strokeWidth="7" />
            <path d="M-20 200 C 60 210 100 220 120 215" strokeWidth="8" />
            <path d="M330 120 C 370 150 400 170 420 180" strokeWidth="5" />
          </>
        ) : (
          <>
            <path d="M1620 90 C 1480 110 1330 140 1120 150" strokeWidth="13" />
            <path d="M1450 115 C 1430 180 1440 240 1500 300" strokeWidth="6" />
            <path d="M1300 135 C 1260 170 1230 185 1210 195" strokeWidth="5" />
          </>
        )}
      </g>
      {dots.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${b.y})`}>
          <circle r={b.r} fill={b.c} opacity="0.95" />
          <circle r={b.r * 0.28} fill="#FFF1C9" opacity="0.9" />
        </g>
      ))}
    </svg>
  );
}

function Branches() {
  return (
    <div className="absolute inset-0" aria-hidden>
      <Corner side="left" />
      <Corner side="right" />
    </div>
  );
}

// ───────── falling petals (canvas, so there can be many) ─────────
function PetalRain({ wind }: { wind: React.MutableRefObject<number> }) {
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
    const colours = ["#F7BFCD", "#F2A0B4", "#FBD5DE", "#EF8AA3", "#FFE4EA"];
    const n = w < 640 ? 45 : 85;
    // They start above the page and fall in, staggered, so it begins as a first gentle shower.
    const ps = Array.from({ length: n }, () => ({
      x: Math.random() * w * 1.2 - w * 0.1,
      y: -20 - Math.random() * h * 1.1,
      s: 7 + Math.random() * 9,
      vy: 0.5 + Math.random() * 0.9,
      vx: -0.2 + Math.random() * 0.5,
      r: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.04,
      f: Math.random() * Math.PI * 2,
      c: colours[Math.floor(Math.random() * colours.length)],
    }));
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(2.5, (now - last) / 16.7);
      last = now;
      ctx.clearRect(0, 0, w, h);
      const g = wind.current;
      for (const p of ps) {
        p.f += 0.05 * dt;
        p.x += (p.vx + Math.sin(p.f) * 0.6 + g * (1 + p.s / 10)) * dt;
        p.y += (p.vy + g * 0.25) * dt;
        p.r += (p.vr + g * 0.01) * dt;
        if (p.y > h + 20 || p.x > w + 40) {
          if (g > 1) continue; // during the gust they blow away for good
          p.y = -20; p.x = Math.random() * w * 1.1 - w * 0.1;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.scale(1, 0.55 + Math.abs(Math.cos(p.f)) * 0.45); // the flutter
        ctx.fillStyle = p.c;
        ctx.globalAlpha = 0.92;
        const s = p.s;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s * 0.9, -s * 0.6, s * 0.7, s * 0.7, 0, s);
        ctx.bezierCurveTo(-s * 0.7, s * 0.7, -s * 0.9, -s * 0.6, 0, -s);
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
  }, [wind]);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />;
}

// ───────── the opening ─────────
const mix = (t: number) => {
  const a = [95, 128, 68];
  const b = [190, 64, 98];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
};

export default function FujiOpening({ name, line }: { name: string; line?: string }) {
  const [phase, setPhase] = useState<"scene" | "exit" | "done">("scene");
  const [reduce, setReduce] = useState(false);
  const wind = useRef(0);
  const hole = useMotionValue(-170); // below zero = fully closed (the soft edge is 160px wide)
  const mask = useMotionTemplate`radial-gradient(circle at 50% 46%, transparent ${hole}px, #000 calc(${hole}px + 160px))`;

  useEffect(() => {
    const r = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduce(r);
    const html = document.documentElement;
    html.style.overflow = "hidden";
    const t = setTimeout(() => setPhase("exit"), r ? 1200 : HOLD_MS);
    const onKey = (e: KeyboardEvent) => (e.key === "Escape" || e.key === "Enter") && setPhase("exit");
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      html.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (phase !== "exit") return;
    document.documentElement.style.overflow = "";
    // A gust of wind picks up the petals...
    const gust = animate(0, 9, { duration: 1.2, ease: "easeIn", onUpdate: (v) => (wind.current = v) });
    // ...and the scene opens from the centre onto the portfolio.
    const diag = Math.hypot(window.innerWidth, window.innerHeight);
    const open = animate(hole, diag, { delay: reduce ? 0 : 0.35, duration: reduce ? 0.6 : EXIT_S - 0.35, ease: [0.6, 0, 0.2, 1] });
    const t = setTimeout(() => setPhase("done"), (reduce ? 0.7 : EXIT_S + 0.15) * 1000);
    return () => {
      gust.stop();
      open.stop();
      clearTimeout(t);
    };
  }, [phase, hole, reduce]);

  if (phase === "done") return null;
  const exiting = phase === "exit";
  const letters = Array.from(name || "Welcome");
  // Each layer glides towards the viewer at its own speed (near things move faster).
  const zoom = (to: number, y = 0) => ({
    initial: { scale: 1.08 },
    animate: exiting ? { scale: to, y } : { scale: 1 },
    transition: exiting ? { duration: EXIT_S, ease: glide } : { duration: 6, ease: soft },
  });

  return (
    <motion.div
      className="fixed inset-0 z-[200] overflow-hidden bg-[#F6D3DC]"
      style={{ WebkitMaskImage: mask, maskImage: mask }}
      aria-hidden={exiting}
      role="presentation"
    >
      <motion.div className="absolute inset-0 origin-[60%_35%]" {...zoom(1.25)}><Sky /></motion.div>
      <motion.div className="absolute inset-0 origin-[50%_40%]" {...zoom(1.7, 40)}><Fuji /></motion.div>
      <motion.div className="absolute inset-0 origin-[50%_80%]" {...zoom(2.2, 60)}><Mist /></motion.div>
      {!reduce && <PetalRain wind={wind} />}
      <motion.div className="absolute inset-0 origin-[50%_0%]" {...zoom(2.8, -120)}><Branches /></motion.div>

      {/* the name, appearing slowly over the sky */}
      <motion.div
        className="absolute inset-x-0 top-[19%] flex flex-col items-center px-6 text-center sm:top-[12%]"
        animate={exiting ? { opacity: 0, y: -40, filter: "blur(8px)", scale: 1.08 } : {}}
        transition={{ duration: 0.7, ease: soft }}
      >
        <motion.p
          className="mb-3 text-[0.68rem] font-medium uppercase tracking-[0.32em] text-[#7a5560] sm:text-xs"
          initial={{ opacity: 0, letterSpacing: "0.6em" }}
          animate={{ opacity: 1, letterSpacing: "0.32em" }}
          transition={{ delay: 1.0, duration: 1.6, ease: soft }}
        >
          welcome to the world of
        </motion.p>
        <h2
          aria-label={name}
          className="px-[0.12em] pb-[0.18em] text-[clamp(3.2rem,13vw,8rem)] leading-none [font-family:var(--font-name),Georgia,serif] [font-style:var(--name-style,italic)] [font-weight:500] [letter-spacing:var(--name-tracking,-0.02em)] [text-shadow:0_2px_30px_rgba(255,255,255,0.75)]"
        >
          {letters.map((ch, i) => (
            <motion.span
              key={i}
              aria-hidden
              className="inline-block"
              style={{ color: mix(letters.length > 1 ? i / (letters.length - 1) : 0) }}
              initial={{ opacity: 0, y: 24, filter: "blur(14px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 1.5 + i * 0.12, duration: 1.3, ease: soft }}
            >
              {ch === " " ? " " : ch}
            </motion.span>
          ))}
        </h2>
        {line && (
          <motion.p
            className="mt-2 font-display text-lg italic text-[#5b3f45] sm:text-2xl"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.9 + letters.length * 0.12, duration: 1.1, ease: soft }}
          >
            {line}
          </motion.p>
        )}
      </motion.div>

      {!exiting && (
        <motion.button
          type="button"
          data-no-chime
          onClick={() => setPhase("exit")}
          className="absolute bottom-[calc(1.5rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 rounded-full border border-white/70 bg-white/55 px-5 py-2.5 text-sm font-medium text-[#6b4a50] shadow-[0_10px_30px_-12px_rgba(107,74,80,0.5)] backdrop-blur transition hover:bg-white"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8 }}
        >
          Enter ✿
        </motion.button>
      )}
    </motion.div>
  );
}
