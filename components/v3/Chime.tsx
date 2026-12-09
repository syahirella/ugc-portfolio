"use client";
import { useEffect, useRef, useState } from "react";

const KEY = "syahirella-petal-sound";
// Warm, gentle notes (C major pentatonic, middle range) — any two sound lovely together.
const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

/**
 * A soft, bell-like chime on every click, like a kalimba or a wind chime in
 * a light breeze. Made with the browser's own audio (no sound files). A small
 * switch in the corner turns it on or off, and the visitor's choice is remembered.
 */
export default function Chime() {
  const [on, setOn] = useState(true);
  const ctx = useRef<AudioContext | null>(null);
  const last = useRef(-1);

  useEffect(() => {
    if (localStorage.getItem(KEY) === "off") setOn(false);
  }, []);

  const petal = () => {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    ctx.current ??= new Ctx();
    const ac = ctx.current;
    if (ac.state === "suspended") ac.resume();
    const now = ac.currentTime;

    // Warm and rounded: high frequencies gently rolled off.
    const warm = ac.createBiquadFilter();
    warm.type = "lowpass";
    warm.frequency.value = 1300;
    warm.Q.value = 0.3;
    const pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
    if (pan) pan.pan.value = (Math.random() - 0.5) * 0.5;
    (pan ? warm.connect(pan) : warm).connect(ac.destination);

    let i = Math.floor(Math.random() * NOTES.length);
    if (i === last.current) i = (i + 2) % NOTES.length;
    last.current = i;
    const f = NOTES[i];

    // One kalimba-like "tine": a pure tone with a soft, fast-fading shimmer on top.
    const tine = (hz: number, at: number, vol: number) => {
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol, at + 0.05); // soft, unhurried start, no click
      g.gain.exponentialRampToValueAtTime(0.0001, at + 2.4); // long, calm fade
      g.connect(warm);
      const body = ac.createOscillator();
      body.type = "sine";
      body.frequency.value = hz;
      body.connect(g);
      body.start(at);
      body.stop(at + 2.5);

      const shimmerGain = ac.createGain();
      shimmerGain.gain.setValueAtTime(0.0001, at);
      shimmerGain.gain.exponentialRampToValueAtTime(vol * 0.08, at + 0.04);
      shimmerGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.45);
      shimmerGain.connect(warm);
      const shimmer = ac.createOscillator();
      shimmer.type = "sine";
      shimmer.frequency.value = hz * 2.76; // the bright overtone of a real kalimba tine
      shimmer.connect(shimmerGain);
      shimmer.start(at);
      shimmer.stop(at + 0.5);
    };

    tine(f, now, 0.035);
    // Like a wind chime: sometimes a second, quieter note answers softly.
    if (Math.random() < 0.45) tine(NOTES[(i + 2) % NOTES.length], now + 0.2 + Math.random() * 0.12, 0.014);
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
