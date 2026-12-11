"use client";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";

/*
 * Sound for The Sakura Edit.
 *  - Background music: OFF until the visitor presses play. Uses the MP3 from the
 *    editor if there is one, otherwise a gentle sakura melody made live in the
 *    browser (soft pads + kalimba notes, no file needed).
 *  - Music fades right down whenever a video plays with sound, and comes back after.
 *  - Click chimes (the soft kalimba notes from the main page) and the camera
 *    shutter sound only play when the visitor turns sound effects on.
 */

type State = { music: boolean; effects: boolean; ducked: boolean };
let state: State = { music: false, effects: false, ducked: false };
const subs = new Set<() => void>();
const set = (p: Partial<State>) => {
  state = { ...state, ...p };
  subs.forEach((f) => f());
};
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => subs.delete(f);
};
export const useSound = () => useSyncExternalStore(subscribe, () => state, () => state);

let ac: AudioContext | null = null;
const ctx = () => {
  if (!ac) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ac = new C();
  }
  if (ac.state === "suspended") ac.resume();
  return ac;
};

const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
function tine(a: AudioContext, out: AudioNode, hz: number, at: number, vol: number, len = 2.4) {
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  g.connect(out);
  const o = a.createOscillator();
  o.type = "sine";
  o.frequency.value = hz;
  o.connect(g);
  o.start(at);
  o.stop(at + len + 0.1);
  const sg = a.createGain();
  sg.gain.setValueAtTime(0.0001, at);
  sg.gain.exponentialRampToValueAtTime(vol * 0.08, at + 0.03);
  sg.gain.exponentialRampToValueAtTime(0.0001, at + 0.45);
  sg.connect(out);
  const s = a.createOscillator();
  s.frequency.value = hz * 2.76;
  s.connect(sg);
  s.start(at);
  s.stop(at + 0.5);
}

/** The soft click chime (same feel as the main page). */
export function chime() {
  if (!state.effects) return;
  try {
    const a = ctx();
    if (!a) return;
    const warm = a.createBiquadFilter();
    warm.type = "lowpass";
    warm.frequency.value = 1300;
    warm.connect(a.destination);
    const i = Math.floor(Math.random() * NOTES.length);
    tine(a, warm, NOTES[i], a.currentTime, 0.035);
    if (Math.random() < 0.45) tine(a, warm, NOTES[(i + 2) % NOTES.length], a.currentTime + 0.22, 0.014);
  } catch {}
}

/** A little mechanical shutter "k-chik". */
export function shutterSound() {
  if (!state.effects && !state.music) return;
  try {
    const a = ctx();
    if (!a) return;
    const click = (at: number, vol: number, f: number) => {
      const len = 0.05;
      const buf = a.createBuffer(1, Math.floor(a.sampleRate * len), a.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4);
      const src = a.createBufferSource();
      src.buffer = buf;
      const bp = a.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = f;
      bp.Q.value = 0.9;
      const g = a.createGain();
      g.gain.value = vol;
      src.connect(bp).connect(g).connect(a.destination);
      src.start(at);
    };
    const t = a.currentTime;
    click(t, 0.5, 2600);
    click(t + 0.085, 0.35, 1700);
  } catch {}
}

/* ───────── generative "Sakura Breeze" ───────── */
const CHORDS = [
  [174.61, 220, 261.63, 329.63], // Fmaj7
  [130.81, 196, 246.94, 293.66], // Cmaj9-ish
  [220, 261.63, 329.63, 392], // Am7
  [196, 246.94, 293.66, 329.63], // G6
];
const MELODY = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];

class Breeze {
  a: AudioContext;
  master: GainNode;
  bus: GainNode;
  timer = 0;
  next = 0;
  chord = 0;
  nextNote = 0;
  constructor(a: AudioContext) {
    this.a = a;
    this.master = a.createGain();
    this.master.gain.value = 0.0001;
    this.master.connect(a.destination);
    // soft room reverb
    const verb = a.createConvolver();
    const len = a.sampleRate * 3.2;
    const ir = a.createBuffer(2, len, a.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    verb.buffer = ir;
    const wet = a.createGain();
    wet.gain.value = 0.55;
    const lp = a.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2200;
    this.bus = a.createGain();
    this.bus.connect(lp);
    lp.connect(this.master);
    lp.connect(verb).connect(wet).connect(this.master);
  }
  pad(at: number, freqs: number[]) {
    const a = this.a;
    const f = a.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 900;
    f.connect(this.bus);
    freqs.forEach((hz, i) => {
      [-4, 4].forEach((cents) => {
        const o = a.createOscillator();
        o.type = i === 0 ? "sine" : "triangle";
        o.frequency.value = hz;
        o.detune.value = cents;
        const g = a.createGain();
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(0.012, at + 2.6);
        g.gain.setValueAtTime(0.012, at + 6);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 9.5);
        o.connect(g).connect(f);
        o.start(at);
        o.stop(at + 9.7);
      });
    });
  }
  tick = () => {
    const now = this.a.currentTime;
    while (this.next < now + 1) {
      this.pad(this.next, CHORDS[this.chord % CHORDS.length]);
      this.chord++;
      this.next += 8;
    }
    while (this.nextNote < now + 1) {
      if (Math.random() < 0.78) {
        const hz = MELODY[Math.floor(Math.random() * MELODY.length)];
        tine(this.a, this.bus, hz, this.nextNote, 0.02 + Math.random() * 0.012, 3);
      }
      this.nextNote += [0.6, 0.9, 1.2, 1.8][Math.floor(Math.random() * 4)];
    }
  };
  start() {
    this.next = this.nextNote = this.a.currentTime + 0.1;
    this.tick();
    this.timer = window.setInterval(this.tick, 250);
  }
  stop() {
    clearInterval(this.timer);
  }
  level(v: number, t = 1.2) {
    const g = this.master.gain;
    g.cancelScheduledValues(this.a.currentTime);
    g.setValueAtTime(Math.max(0.0001, g.value), this.a.currentTime);
    g.exponentialRampToValueAtTime(Math.max(0.0001, v), this.a.currentTime + t);
  }
}

export default function SoundPlayer({ track, title }: { track?: string | null; title?: string | null }) {
  const s = useSound();
  const breeze = useRef<Breeze | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const fade = useRef(0);

  // remember the effects choice only (music always starts off)
  useEffect(() => {
    try {
      if (localStorage.getItem("sk-effects") === "on") set({ effects: true });
    } catch {}
  }, []);

  // duck the music while any video plays with sound
  useEffect(() => {
    const check = () => {
      const loud = Array.from(document.querySelectorAll("video")).some((v) => !v.paused && !v.muted && v.volume > 0);
      if (loud !== state.ducked) set({ ducked: loud });
    };
    const evs = ["play", "pause", "ended", "volumechange", "emptied"];
    evs.forEach((e) => document.addEventListener(e, check, true));
    return () => evs.forEach((e) => document.removeEventListener(e, check, true));
  }, []);

  // click chimes
  useEffect(() => {
    const on = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest("[data-no-chime]")) return;
      chime();
    };
    document.addEventListener("click", on, true);
    return () => document.removeEventListener("click", on, true);
  }, []);

  // music on/off and ducking
  useEffect(() => {
    const target = s.music ? (s.ducked ? 0.08 : 1) : 0;
    if (track) {
      audio.current ??= Object.assign(new Audio(track), { loop: true, volume: 0 });
      const el = audio.current;
      if (target > 0 && el.paused) el.play().catch(() => set({ music: false }));
      cancelAnimationFrame(fade.current);
      const step = () => {
        const v = el.volume + (target * 0.6 - el.volume) * 0.08;
        el.volume = Math.max(0, Math.min(1, v));
        if (Math.abs(el.volume - target * 0.6) > 0.01) fade.current = requestAnimationFrame(step);
        else if (target === 0) el.pause();
      };
      step();
      return;
    }
    if (!s.music && !breeze.current) return;
    const a = ctx();
    if (!a) return;
    if (!breeze.current) {
      breeze.current = new Breeze(a);
      breeze.current.start();
    }
    breeze.current.level(target * 0.9, target === 0 ? 0.8 : 1.6);
    if (!s.music) {
      const b = breeze.current;
      const t = setTimeout(() => {
        if (!state.music && breeze.current === b) {
          b.stop();
          breeze.current = null;
        }
      }, 1200);
      return () => clearTimeout(t);
    }
  }, [s.music, s.ducked, track]);

  useEffect(() => () => {
    breeze.current?.stop();
    audio.current?.pause();
  }, []);

  const toggleEffects = () => {
    const next = !state.effects;
    set({ effects: next });
    try {
      localStorage.setItem("sk-effects", next ? "on" : "off");
    } catch {}
    if (next) chime();
  };

  return (
    <div data-no-chime className="fixed bottom-4 left-4 z-[85] flex items-center gap-1 rounded-full border border-white/60 bg-sk-ivory/70 p-1.5 pr-2 shadow-[0_14px_34px_-16px_rgba(80,56,45,0.45)] backdrop-blur-xl sm:bottom-6 sm:left-6">
      <button
        type="button"
        onClick={() => set({ music: !state.music })}
        aria-pressed={s.music}
        aria-label={s.music ? "Pause background music" : "Play background music"}
        data-sk={s.music ? "Pause" : "Play"}
        className="grid h-9 w-9 place-items-center rounded-full bg-sk-cherry text-sk-ivory transition-transform hover:scale-105"
      >
        {s.music ? (
          <svg viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor"><rect x="2" y="1.5" width="2.6" height="9" rx="1" /><rect x="7.4" y="1.5" width="2.6" height="9" rx="1" /></svg>
        ) : (
          <svg viewBox="0 0 12 12" className="ml-0.5 h-3 w-3" fill="currentColor"><path d="M3 1.6v8.8c0 .5.5.8.9.5l6.6-4.4a.6.6 0 0 0 0-1L3.9 1.1c-.4-.3-.9 0-.9.5Z" /></svg>
        )}
      </button>
      <div className="flex items-center gap-2.5 pl-2 pr-1">
        <span aria-hidden className="flex h-4 items-end gap-[2px]">
          {[0, 1, 2, 3, 4].map((b) => (
            <span key={b} className={`w-[2px] rounded-full bg-sk-rose ${s.music && !s.ducked ? "sk-wave" : ""}`} style={{ height: s.music && !s.ducked ? undefined : 3, animationDelay: `${b * 0.13}s` }} />
          ))}
        </span>
        <span className="hidden leading-none sm:block">
          <span className="block font-skserif text-[0.95rem] italic text-sk-choco">{title || "Sakura Breeze"}</span>
          <AnimatePresence mode="wait">
            <motion.span key={s.music ? (s.ducked ? "d" : "p") : "o"} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-0.5 block font-sksans text-[0.5rem] uppercase tracking-[0.3em] text-sk-rose">
              {s.music ? (s.ducked ? "paused for video" : "now playing") : "music off"}
            </motion.span>
          </AnimatePresence>
        </span>
      </div>
      <span aria-hidden className="mx-1 h-6 w-px bg-sk-choco/15" />
      <button
        type="button"
        onClick={toggleEffects}
        aria-pressed={s.effects}
        aria-label={s.effects ? "Turn sound effects off" : "Turn sound effects on (click chimes and camera shutter)"}
        title="Click chimes & shutter sound"
        className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 font-sksans text-[0.55rem] uppercase tracking-[0.22em] transition-colors ${s.effects ? "bg-sk-sakura text-sk-cherry" : "text-sk-choco/60 hover:text-sk-cherry"}`}
      >
        <svg viewBox="-50 -50 100 100" className="h-3 w-3" aria-hidden>
          {[0, 72, 144, 216, 288].map((r) => (
            <path key={r} transform={`rotate(${r})`} d="M0 -4 C -16 -14 -20 -34 -9 -44 L 0 -38 L 9 -44 C 20 -34 16 -14 0 -4 Z" fill="currentColor" />
          ))}
        </svg>
        <span className="hidden sm:inline">{s.effects ? "Chimes on" : "Chimes"}</span>
      </button>
    </div>
  );
}
