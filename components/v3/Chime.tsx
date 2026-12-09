"use client";
import { useEffect, useRef, useState } from "react";

const KEY = "syahirella-petal-sound";

/**
 * A cute, soft "pop" on every click, like a little bubble popping. Each pop
 * is a slightly different pitch. Made with the browser's own audio (no sound
 * files). A small switch in the corner turns it on or off, and the visitor's
 * choice is remembered.
 */
export default function Chime() {
  const [on, setOn] = useState(true);
  const ctx = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (localStorage.getItem(KEY) === "off") setOn(false);
  }, []);

  const petal = () => {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    ctx.current ??= new Ctx();
    const ac = ctx.current;
    if (ac.state === "suspended") ac.resume();
    const t = ac.currentTime;

    const soft = ac.createBiquadFilter();
    soft.type = "lowpass";
    soft.frequency.value = 2600;
    const pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
    if (pan) pan.pan.value = (Math.random() - 0.5) * 0.4;
    (pan ? soft.connect(pan) : soft).connect(ac.destination);

    // The "pop": a round tone that swoops quickly upward, then vanishes.
    const base = 330 + Math.random() * 160;
    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(base * 3.2, t + 0.045);
    osc.frequency.exponentialRampToValueAtTime(base * 2.6, t + 0.12);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(g).connect(soft);
    osc.start(t);
    osc.stop(t + 0.16);

    // A tiny, quieter "bloop" echo right after, for extra cuteness.
    const echo = ac.createOscillator();
    echo.type = "sine";
    echo.frequency.setValueAtTime(base * 2.2, t + 0.05);
    echo.frequency.exponentialRampToValueAtTime(base * 3.6, t + 0.09);
    const eg = ac.createGain();
    eg.gain.setValueAtTime(0.0001, t + 0.05);
    eg.gain.exponentialRampToValueAtTime(0.045, t + 0.058);
    eg.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    echo.connect(eg).connect(soft);
    echo.start(t + 0.05);
    echo.stop(t + 0.15);
  };

  useEffect(() => {
    if (!on) return;
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest("[data-no-chime]")) return;
      try {
        petal();
      } catch {
        /* sound is optional */
      }
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = () => {
    const next = !on;
    setOn(next);
    localStorage.setItem(KEY, next ? "on" : "off");
    if (next) {
      try {
        petal();
      } catch {
        /* ignore */
      }
    }
  };

  return (
    <button
      type="button"
      data-no-chime
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? "Turn click sounds off" : "Turn click sounds on"}
      className="fixed bottom-4 left-4 z-[80] inline-flex items-center gap-2 rounded-full border border-ink/10 bg-bg/85 px-3.5 py-2 text-xs font-medium text-ink/80 shadow-[0_10px_25px_-12px_rgb(var(--ink)/0.4)] backdrop-blur transition hover:text-accent"
    >
      <span aria-hidden className={`flex h-3 items-end gap-[2px] ${on ? "" : "opacity-40"}`}>
        {[0, 1, 2].map((b) => (
          <span key={b} className={`w-[3px] rounded-full bg-accent ${on ? "sound-bar" : ""}`} style={{ height: on ? undefined : 4, animationDelay: `${b * 0.18}s` }} />
        ))}
      </span>
      {on ? "🌸 Sound on" : "Sound off"}
    </button>
  );
}
