"use client";
import { useEffect, useRef, useState } from "react";

// Soft, calming notes (C major pentatonic), like a little kalimba or wind chime.
const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
const KEY = "syahirella-sound";

/**
 * Plays a gentle chime when a button or link is clicked, and shows a small
 * "sound on / off" switch in the corner. Made with the browser's own audio,
 * so there are no sound files to download. Videos are left alone.
 */
export default function Chime() {
  const [on, setOn] = useState(true);
  const ctx = useRef<AudioContext | null>(null);
  const last = useRef(-1);

  useEffect(() => {
    if (localStorage.getItem(KEY) === "off") setOn(false);
  }, []);

  const play = (freq?: number, volume = 0.16) => {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      ctx.current ??= new Ctx();
      const ac = ctx.current;
      if (ac.state === "suspended") ac.resume();
      let i = Math.floor(Math.random() * NOTES.length);
      if (i === last.current) i = (i + 2) % NOTES.length;
      last.current = i;
      const f = freq ?? NOTES[i];
      const t = ac.currentTime;

      const out = ac.createGain();
      out.gain.setValueAtTime(0.0001, t);
      out.gain.exponentialRampToValueAtTime(volume, t + 0.012);
      out.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      const tone = ac.createBiquadFilter();
      tone.type = "lowpass";
      tone.frequency.value = 3200;
      out.connect(tone).connect(ac.destination);

      // Main note + a quiet sparkle an octave up + a soft echo a fifth up.
      [[f, 1], [f * 2, 0.28], [f * 1.5, 0.12]].forEach(([hz, amp], k) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = k === 0 ? "sine" : "triangle";
        osc.frequency.value = hz;
        g.gain.value = amp;
        osc.connect(g).connect(out);
        osc.start(t + k * 0.03);
        osc.stop(t + 1.5);
      });
    } catch {
      /* sound is optional */
    }
  };

  useEffect(() => {
    if (!on) return;
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest("a, button, [role='button']");
      if (!el || el.closest("[data-cursor], [data-no-chime]")) return;
      play();
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = () => {
    const next = !on;
    setOn(next);
    localStorage.setItem(KEY, next ? "on" : "off");
    if (next) setTimeout(() => play(783.99, 0.14), 0);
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
      {on ? "Sound on" : "Sound off"}
    </button>
  );
}
