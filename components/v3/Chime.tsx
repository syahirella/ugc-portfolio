"use client";
import { useEffect, useRef, useState } from "react";

const KEY = "syahirella-petal-sound";
// Soft, high notes (pentatonic), so any two clicks sound gentle together.
const NOTES = [1046.5, 1174.66, 1318.51, 1567.98, 1760];

/**
 * A soft, soothing "petal" sound on every click: a light airy brush, like a
 * petal falling past, with a faint glassy bell underneath. Made with the
 * browser's own audio (no sound files). A small switch in the corner turns
 * it on or off, and the visitor's choice is remembered.
 */
export default function Chime() {
  const [on, setOn] = useState(true);
  const ctx = useRef<AudioContext | null>(null);
  const noise = useRef<AudioBuffer | null>(null);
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
    const t = ac.currentTime;

    const master = ac.createGain();
    master.gain.value = 0.9;
    const pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
    if (pan) pan.pan.value = (Math.random() - 0.5) * 0.6;
    (pan ? master.connect(pan) : master).connect(ac.destination);

    // 1) The airy brush: soft noise swept downward, like a petal drifting past.
    if (!noise.current) {
      const len = Math.floor(ac.sampleRate * 0.9);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      let prev = 0;
      for (let i = 0; i < len; i++) {
        prev = prev * 0.6 + (Math.random() * 2 - 1) * 0.4; // slightly warmer than white noise
        d[i] = prev;
      }
      noise.current = buf;
    }
    const air = ac.createBufferSource();
    air.buffer = noise.current;
    const sweep = ac.createBiquadFilter();
    sweep.type = "bandpass";
    sweep.Q.value = 1.4;
    const startF = 2600 + Math.random() * 900;
    sweep.frequency.setValueAtTime(startF, t);
    sweep.frequency.exponentialRampToValueAtTime(startF * 0.32, t + 0.55);
    const airGain = ac.createGain();
    airGain.gain.setValueAtTime(0.0001, t);
    airGain.gain.exponentialRampToValueAtTime(0.07, t + 0.07);
    airGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    air.connect(sweep).connect(airGain).connect(master);
    air.start(t);
    air.stop(t + 0.7);

    // 2) A faint, glassy bell that fades slowly.
    let i = Math.floor(Math.random() * NOTES.length);
    if (i === last.current) i = (i + 2) % NOTES.length;
    last.current = i;
    const soft = ac.createBiquadFilter();
    soft.type = "lowpass";
    soft.frequency.value = 2400;
    const bell = ac.createGain();
    bell.gain.setValueAtTime(0.0001, t + 0.03);
    bell.gain.exponentialRampToValueAtTime(0.045, t + 0.06);
    bell.gain.exponentialRampToValueAtTime(0.0001, t + 1.7);
    soft.connect(bell).connect(master);
    [[NOTES[i], 1], [NOTES[i] * 1.5, 0.18]].forEach(([hz, amp]) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.value = hz;
      g.gain.value = amp;
      osc.connect(g).connect(soft);
      osc.start(t + 0.03);
      osc.stop(t + 1.8);
    });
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
