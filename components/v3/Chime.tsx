"use client";
import { useEffect, useRef, useState } from "react";

type Mode = "glitter" | "meow" | "off";
const KEY = "syahirella-sound-mode";
const NEXT: Record<Mode, Mode> = { glitter: "meow", meow: "off", off: "glitter" };
const LABEL: Record<Mode, string> = { glitter: "✨ Glitter", meow: "🐱 Meow", off: "Sound off" };

/**
 * Cute click sounds anywhere on the page: a sprinkle of glitter, or a soft
 * little meow (a bit different every time). Made with the browser's own audio,
 * so there are no sound files. A small switch in the corner cycles
 * Glitter → Meow → Off, and the visitor's choice is remembered.
 */
export default function Chime() {
  const [mode, setMode] = useState<Mode>("glitter");
  const ctx = useRef<AudioContext | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(KEY) as Mode | null;
    if (saved && saved in NEXT) setMode(saved);
  }, []);

  const audio = () => {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    ctx.current ??= new Ctx();
    if (ctx.current.state === "suspended") ctx.current.resume();
    return ctx.current;
  };

  /** A quick shimmer of tiny high "tings", like glitter falling. */
  const glitter = () => {
    const ac = audio();
    if (!ac) return;
    const t0 = ac.currentTime;
    const scale = [1568, 1760, 2093, 2349, 2637, 3136, 3520, 4186];
    const count = 7 + Math.floor(Math.random() * 5);
    for (let i = 0; i < count; i++) {
      const t = t0 + i * (0.022 + Math.random() * 0.02);
      const osc = ac.createOscillator();
      const g = ac.createGain();
      const pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
      osc.type = "sine";
      osc.frequency.value = scale[Math.floor(Math.random() * scale.length)] * (1 + (Math.random() - 0.5) * 0.01);
      const peak = 0.06 * (1 - i / (count + 2));
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22 + Math.random() * 0.2);
      if (pan) pan.pan.value = (Math.random() - 0.5) * 1.2;
      osc.connect(g);
      (pan ? g.connect(pan) : g).connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.5);
    }
  };

  /** A soft, tiny kitten "mew", with a slightly different pitch and length each time. */
  const meow = () => {
    const ac = audio();
    if (!ac) return;
    const t = ac.currentTime;
    const base = 520 + Math.random() * 260; // kitten-ish pitch
    const len = 0.32 + Math.random() * 0.22;
    const rise = 1.25 + Math.random() * 0.3;

    const voice = ac.createOscillator();
    voice.type = "sawtooth";
    voice.frequency.setValueAtTime(base * 0.85, t);
    voice.frequency.linearRampToValueAtTime(base * rise, t + len * 0.35);
    voice.frequency.exponentialRampToValueAtTime(base * 0.7, t + len);

    // A little wobble makes it sound alive.
    const vib = ac.createOscillator();
    const vibAmt = ac.createGain();
    vib.frequency.value = 6 + Math.random() * 3;
    vibAmt.gain.value = base * 0.02;
    vib.connect(vibAmt).connect(voice.frequency);

    // "mee-ow" mouth shape: a bright vowel that closes into a round one.
    const mouth = ac.createBiquadFilter();
    mouth.type = "bandpass";
    mouth.Q.value = 4;
    mouth.frequency.setValueAtTime(1100, t);
    mouth.frequency.linearRampToValueAtTime(2600, t + len * 0.3);
    mouth.frequency.exponentialRampToValueAtTime(800, t + len);
    const soften = ac.createBiquadFilter();
    soften.type = "lowpass";
    soften.frequency.value = 3800;

    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.05);
    g.gain.setValueAtTime(0.2, t + len * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.08);

    voice.connect(mouth).connect(soften).connect(g).connect(ac.destination);
    voice.start(t);
    vib.start(t);
    voice.stop(t + len + 0.1);
    vib.stop(t + len + 0.1);
  };

  useEffect(() => {
    if (mode === "off") return;
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest("[data-no-chime]")) return;
      try {
        if (mode === "glitter") glitter();
        else meow();
      } catch {
        /* sound is optional */
      }
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const cycle = () => {
    const next = NEXT[mode];
    setMode(next);
    localStorage.setItem(KEY, next);
    try {
      if (next === "glitter") glitter();
      if (next === "meow") meow();
    } catch {
      /* ignore */
    }
  };

  const on = mode !== "off";
  return (
    <button
      type="button"
      data-no-chime
      onClick={cycle}
      aria-label={`Click sound: ${mode}. Tap to change`}
      title="Tap to switch: Glitter → Meow → Off"
      className="fixed bottom-4 left-4 z-[80] inline-flex items-center gap-2 rounded-full border border-ink/10 bg-bg/85 px-3.5 py-2 text-xs font-medium text-ink/80 shadow-[0_10px_25px_-12px_rgb(var(--ink)/0.4)] backdrop-blur transition hover:text-accent"
    >
      <span aria-hidden className={`flex h-3 items-end gap-[2px] ${on ? "" : "opacity-40"}`}>
        {[0, 1, 2].map((b) => (
          <span key={b} className={`w-[3px] rounded-full bg-accent ${on ? "sound-bar" : ""}`} style={{ height: on ? undefined : 4, animationDelay: `${b * 0.18}s` }} />
        ))}
      </span>
      {LABEL[mode]}
    </button>
  );
}
