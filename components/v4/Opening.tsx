"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

// Soft, feminine opening: a sakura blooms, the name appears letter by letter,
// then two blush curtains glide apart to reveal the portfolio.
const SHOW_MS = 3000; // how long the opening holds before the curtains open
const OPEN_S = 1.25; // how long the curtains take to open

const ease = [0.65, 0, 0.35, 1] as const;
const soft = [0.22, 1, 0.36, 1] as const;

// Each letter fades from matcha green to strawberry pink, like the hero name.
const mix = (t: number) => {
  const a = [95, 128, 68];
  const b = [201, 74, 107];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
};

function Bloom() {
  // Five rounded sakura petals, each with the little notch at its tip, opening one by one.
  const petal = "M0 -7 C -13 -12 -22 -30 -15 -42 C -11 -49 -4 -50 0 -44 C 4 -50 11 -49 15 -42 C 22 -30 13 -12 0 -7 Z";
  return (
    <svg viewBox="-52 -52 104 104" className="h-24 w-24 overflow-visible sm:h-28 sm:w-28" aria-hidden>
      <motion.g initial={{ rotate: -40 }} animate={{ rotate: 0 }} transition={{ duration: 1.6, ease: soft }} style={{ transformOrigin: "50% 50%", transformBox: "view-box" }}>
        {Array.from({ length: 5 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 72})`}>
            <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15 + i * 0.1, duration: 0.9, ease: soft }} style={{ transformOrigin: "50% 100%", transformBox: "fill-box" }}>
              <path d={petal} fill={i % 2 ? "#F7BFCD" : "#F2A0B4"} />
              <path d="M0 -10 L0 -30" stroke="#E07C96" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
            </motion.g>
          </g>
        ))}
      </motion.g>
      <motion.circle r="6.5" fill="#FFF1C9" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.75, duration: 0.5, ease: soft }} />
      {Array.from({ length: 5 }, (_, i) => {
        const a = ((i * 72 + 36 - 90) * Math.PI) / 180;
        return (
          <motion.circle key={i} r="1.6" fill="#C94A6B" cx={Math.cos(a) * 9.5} cy={Math.sin(a) * 9.5}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 + i * 0.04 }} />
        );
      })}
    </svg>
  );
}

export default function Opening({ name, line }: { name: string; line?: string }) {
  const [phase, setPhase] = useState<"show" | "open" | "done">("show");

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const t = setTimeout(() => setPhase("open"), reduce ? 600 : SHOW_MS);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPhase("open");
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      html.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    if (phase !== "open") return;
    document.documentElement.style.overflow = "";
    const t = setTimeout(() => setPhase("done"), OPEN_S * 1000 + 200);
    return () => clearTimeout(t);
  }, [phase]);

  if (phase === "done") return null;
  const open = phase === "open";
  const letters = Array.from(name || "Welcome");

  const curtain = (side: "left" | "right") => (
    <motion.div
      className={`absolute inset-y-0 ${side === "left" ? "left-0" : "right-0"} w-1/2 overflow-hidden`}
      initial={false}
      animate={open ? { x: side === "left" ? "-102%" : "102%" } : { x: 0 }}
      transition={{ duration: OPEN_S, ease }}
    >
      {/* one shared backdrop, so the two halves look like a single sheet until they part */}
      <div
        className={`absolute inset-y-0 w-[200%] ${side === "left" ? "left-0" : "right-0"}`}
        style={{
          background:
            "radial-gradient(60% 50% at 80% 10%, #F9C9D5 0%, transparent 70%), radial-gradient(55% 45% at 15% 95%, #DCE9C6 0%, transparent 70%), linear-gradient(180deg, #FFF8F5 0%, #FCE9EE 100%)",
        }}
      />
      <div
        className={`absolute inset-y-0 w-10 ${side === "left" ? "right-0 bg-gradient-to-l" : "left-0 bg-gradient-to-r"} from-[rgb(239_138_163/0.18)] to-transparent`}
        style={{ opacity: open ? 1 : 0, transition: "opacity .3s" }}
      />
    </motion.div>
  );

  return (
    <div className="fixed inset-0 z-[200]" role="presentation" aria-hidden={open}>
      {curtain("left")}
      {curtain("right")}

      <AnimatePresence>
        {!open && (
          <motion.div
            key="content"
            className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
            exit={{ opacity: 0, scale: 1.06, filter: "blur(6px)" }}
            transition={{ duration: 0.6, ease: soft }}
          >
            <Bloom />
            <h2
              aria-label={name}
              className="mt-4 px-[0.12em] pb-[0.15em] text-[clamp(3rem,13vw,7rem)] leading-none [font-family:var(--font-name),Georgia,serif] [font-style:var(--name-style,italic)] [font-weight:500] [letter-spacing:var(--name-tracking,-0.02em)]"
            >
              {letters.map((ch, i) => (
                <motion.span
                  key={i}
                  aria-hidden
                  className="inline-block"
                  style={{ color: mix(letters.length > 1 ? i / (letters.length - 1) : 0) }}
                  initial={{ opacity: 0, y: 18, filter: "blur(10px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.7 + i * 0.075, duration: 0.8, ease: soft }}
                >
                  {ch === " " ? " " : ch}
                </motion.span>
              ))}
            </h2>
            <motion.div
              className="mt-1 h-px bg-[rgb(201_74_107/0.45)]"
              initial={{ width: 0 }}
              animate={{ width: 120 }}
              transition={{ delay: 0.9 + letters.length * 0.075, duration: 0.8, ease: soft }}
            />
            {line && (
              <motion.p
                className="mt-4 text-[0.72rem] font-medium uppercase tracking-[0.28em] text-[#6b4a50] sm:text-xs"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1 + letters.length * 0.075, duration: 0.7, ease: soft }}
              >
                {line}
              </motion.p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* a little flurry of petals as the curtains part */}
      {open &&
        Array.from({ length: 14 }, (_, i) => {
          const ang = (i / 14) * Math.PI * 2;
          return (
            <motion.span
              key={i}
              className="absolute left-1/2 top-1/2 block rounded-[100%_0_100%_0]"
              style={{ width: 14, height: 10, background: ["#EF8AA3", "#F6B3C4", "#9BB77D", "#C9DDB0"][i % 4] }}
              initial={{ x: 0, y: 0, opacity: 0.9, rotate: 0, scale: 0.6 }}
              animate={{ x: Math.cos(ang) * (280 + (i % 3) * 120), y: Math.sin(ang) * (200 + (i % 4) * 70) + 60, opacity: 0, rotate: 200, scale: 1.1 }}
              transition={{ duration: 1.4, ease: soft }}
            />
          );
        })}

      {!open && (
        <motion.button
          type="button"
          data-no-chime
          onClick={() => setPhase("open")}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full border border-[rgb(201_74_107/0.25)] bg-white/60 px-4 py-2 text-xs font-medium text-[#6b4a50] backdrop-blur transition hover:bg-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          Enter ✿
        </motion.button>
      )}
    </div>
  );
}
