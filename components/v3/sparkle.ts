"use client";

// Same switch as the click chime: if the visitor turned sounds off, stay quiet.
const KEY = "syahirella-petal-sound";
// Bright pentatonic notes, so any two letters sound pretty together.
const NOTES = [1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093, 2349.32, 2637.02, 3135.96];

let ctx: AudioContext | null = null;
let lastAt = 0;

/**
 * "Twinkle star": one pure, clear little bell per letter. `pos` (0 to 1) is
 * where the cursor is across the name: further right sounds a little higher.
 */
export function sparkle(pos: number) {
  try {
    if (localStorage.getItem(KEY) === "off") return;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    ctx ??= new Ctx();
    const ac = ctx;
    if (ac.state === "suspended") ac.resume().catch(() => {});
    if (ac.state !== "running") return;
    const now = ac.currentTime;
    if (now - lastAt < 0.05) return;
    lastAt = now;

    const soft = ac.createBiquadFilter();
    soft.type = "lowpass";
    soft.frequency.value = 3400;
    soft.Q.value = 0.3;
    const pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
    if (pan) pan.pan.value = (pos - 0.5) * 0.8;
    (pan ? soft.connect(pan) : soft).connect(ac.destination);

    const i = Math.max(0, Math.min(NOTES.length - 1, Math.round(pos * (NOTES.length - 1))));
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.016, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    g.connect(soft);
    const o = ac.createOscillator();
    o.type = "sine";
    o.frequency.value = NOTES[i];
    o.connect(g);
    o.start(now);
    o.stop(now + 0.95);
  } catch {
    /* sound is optional */
  }
}
