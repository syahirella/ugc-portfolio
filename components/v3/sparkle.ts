"use client";

// Same switch as the click chime: if the visitor turned sounds off, stay quiet.
const KEY = "syahirella-petal-sound";
// Bright, airy notes (pentatonic, two octaves up) so any two sound pretty together.
const NOTES = [880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093, 2349.32, 2637.02, 3135.96];

let ctx: AudioContext | null = null;
let lastAt = 0;

/**
 * A soft, glittery twinkle. `pos` (0 to 1) is where the cursor is across the
 * name: further right sounds a little higher, like running a finger along chimes.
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

    const out = ac.createGain();
    out.gain.value = 1;
    // Round off the sparkle so it whispers rather than pings.
    const soft = ac.createBiquadFilter();
    soft.type = "lowpass";
    soft.frequency.value = 2600;
    soft.Q.value = 0.3;
    soft.connect(out);
    const pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
    if (pan) pan.pan.value = (pos - 0.5) * 0.8;
    (pan ? out.connect(pan) : out).connect(ac.destination);

    const i = Math.max(0, Math.min(NOTES.length - 1, Math.round(pos * (NOTES.length - 1))));
    // Two or three tiny, quick "glints" that fade like glitter catching the light.
    const glints = [NOTES[i], NOTES[Math.min(NOTES.length - 1, i + 2)] * 1.003, NOTES[Math.min(NOTES.length - 1, i + 4)]];
    const count = Math.random() < 0.5 ? 2 : 3;
    for (let k = 0; k < count; k++) {
      const at = now + k * (0.035 + Math.random() * 0.03);
      const vol = 0.009 / (k + 1);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol, at + 0.02); // gentle start
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.6);
      g.connect(soft);
      const o = ac.createOscillator();
      o.type = "sine";
      o.frequency.value = glints[k];
      o.connect(g);
      o.start(at);
      o.stop(at + 0.5);
    }
  } catch {
    /* sound is optional */
  }
}
