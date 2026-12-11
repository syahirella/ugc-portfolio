"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

/*
 * "Made you look" — the character follows the visitor's cursor (or finger).
 * It scrubs the frames of the uploaded look-around clip: each direction is a
 * frame in the clip, and moving between directions plays the real frames in
 * between (forwards or backwards), so the eyes lead and the head follows just
 * like in the video. The first and last frames match, so the clip is a loop.
 */

const FRAMES = 97; // public/uploads/look/00.webp … 96.webp
const RING = FRAMES - 1; // frame 96 is the same pose as frame 0
const src = (i: number) => `/uploads/look/${String(i).padStart(2, "0")}.webp`;

// Where she is looking in each key frame (x: screen right +, y: down +).
// The clip only has her looking to her right (screen right), down and at the
// camera, so on the left she keeps her eyes on you / glances down.
const ANCHORS: { f: number; x: number; y: number }[] = [
  { f: 0, x: -0.6, y: -0.8 }, // up-left: at the camera
  { f: 0, x: -1, y: -0.1 }, // left: at the camera
  { f: 52, x: -0.7, y: 0.7 }, // down-left: eyes lowered
  { f: 54, x: 0, y: 1 }, // down
  { f: 72, x: 0.5, y: 0.85 }, // down-right
  { f: 64, x: 0.85, y: 0.5 },
  { f: 40, x: 1, y: 0.15 }, // right, head turned
  { f: 30, x: 0.95, y: -0.2 },
  { f: 20, x: 0.7, y: -0.7 }, // up-right: eyes only
  { f: 14, x: 0.2, y: -1 }, // up
].map((a) => {
  const l = Math.hypot(a.x, a.y);
  return { f: a.f, x: a.x / l, y: a.y / l };
});

const ring = (i: number) => ((i % RING) + RING) % RING;
// shortest signed distance around the loop from a to b
const delta = (a: number, b: number) => {
  let d = ring(b) - ring(a);
  if (d > RING / 2) d -= RING;
  if (d < -RING / 2) d += RING;
  return d;
};

export default function LookAtYou() {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!box || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    setTouch(coarse);

    const imgs: HTMLImageElement[] = [];
    let loaded = 0;
    let started = false;
    let visible = false;
    let raf = 0;
    let cur = 0; // current frame (float, on the ring)
    let target = 0;
    let shown = -1;
    let lastMove = 0;
    let autoUntil = 0; // auto look-around on phones while nobody is touching
    let last = 0;

    const ok = (i: number) => !!imgs[i] && imgs[i].complete && imgs[i].naturalWidth > 0;
    const draw = (i: number, under = -1, a = 1) => {
      if (!ok(i)) return false;
      const w = canvas.width;
      ctx.clearRect(0, 0, w, w);
      ctx.globalAlpha = 1;
      if (under >= 0 && ok(under) && a < 1) {
        ctx.drawImage(imgs[under], 0, 0, w, w);
        ctx.globalAlpha = a;
      }
      ctx.drawImage(imgs[i], 0, 0, w, w);
      ctx.globalAlpha = 1;
      shown = i;
      return true;
    };
    // long jumps would play unrelated frames (blinks, the other side), so
    // those melt across instead; short ones are scrubbed frame by frame
    const JUMP = 22;
    let fadeFrom = -1;
    let fadeT = 1;

    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const px = Math.round(box.clientWidth * dpr);
      if (canvas.width !== px) {
        canvas.width = canvas.height = px;
        const s = shown < 0 ? 0 : shown;
        shown = -1;
        draw(s);
      }
    };

    const load = () => {
      if (started) return;
      started = true;
      // load the resting frame first, then the rest
      const order = [0, ...Array.from({ length: FRAMES - 1 }, (_, i) => i + 1)];
      order.forEach((i) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          loaded++;
          if (i === 0) draw(0);
          if (loaded >= FRAMES) setReady(true);
        };
        img.src = src(i);
        imgs[i] = img;
      });
    };

    const aim = (clientX: number, clientY: number) => {
      const r = box.getBoundingClientRect();
      // her face sits a little above the middle of the frame
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.36;
      const reach = Math.max(260, Math.min(window.innerWidth, window.innerHeight) * 0.45);
      const dx = (clientX - cx) / reach;
      const dy = (clientY - cy) / reach;
      const m = Math.hypot(dx, dy);
      if (m < 0.22) {
        target = 0; // looking straight at you
        return;
      }
      let best = ANCHORS[0];
      let bestDot = -2;
      for (const a of ANCHORS) {
        const dot = (a.x * dx + a.y * dy) / m;
        if (dot > bestDot) {
          bestDot = dot;
          best = a;
        }
      }
      target = best.f;
    };

    const tick = (t: number) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      const now = performance.now();

      if (autoUntil > now) {
        // play the whole look-around once, at the clip's own pace
        cur += dt * 24;
        target = ring(cur);
      } else if (now - lastMove > 2600) {
        target = 0; // nobody around: back to the camera
      }

      let d = delta(cur, target);
      if (Math.abs(d) > JUMP && autoUntil <= now && fadeT >= 1) {
        fadeFrom = shown;
        fadeT = 0;
        // land a few frames short so the final settle is still scrubbed
        cur = ring(target - Math.sign(d) * 3);
        d = delta(cur, target);
      }
      if (Math.abs(d) > 0.01 && autoUntil <= now) {
        // eases in and out: quicker across long jumps, gentle when close
        const speed = Math.min(70, 16 + Math.abs(d) * 2.2);
        const step = Math.sign(d) * Math.min(Math.abs(d), speed * dt);
        cur = ring(cur + step);
      }
      const f = Math.round(cur) % RING;
      if (fadeT < 1) {
        fadeT = Math.min(1, fadeT + dt / 0.26);
        const e = fadeT * fadeT * (3 - 2 * fadeT);
        draw(f, fadeFrom, e);
      } else if (f !== shown) draw(f);
      raf = requestAnimationFrame(tick);
    };
    const run = () => {
      if (!raf && visible && !reduce) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (reduce) return;
      if (e.pointerType !== "mouse" && e.type === "pointermove" && !e.isPrimary) return;
      lastMove = performance.now();
      autoUntil = 0;
      aim(e.clientX, e.clientY);
      run();
    };

    // phones: every few seconds of no touching, she looks around on her own
    let autoTimer = 0;
    if (coarse && !reduce) {
      autoTimer = window.setInterval(() => {
        const now = performance.now();
        if (visible && autoUntil < now && now - lastMove > 5000 && Math.abs(delta(cur, 0)) < 1) {
          cur = 0;
          autoUntil = now + (RING / 24) * 1000;
          run();
        }
      }, 6500);
    }

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) load();
        visible = e.isIntersecting && e.intersectionRatio > 0;
        if (visible) run();
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(box);
    const ro = new ResizeObserver(size);
    ro.observe(box);
    size();

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    return () => {
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      window.clearInterval(autoTimer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section aria-labelledby="look-title" className="container-site py-10 sm:py-16">
      <div className="relative overflow-hidden rounded-[40px] bg-[#fafafa] shadow-[0_30px_70px_-40px_rgb(var(--ink)/0.45)] lg:grid lg:grid-cols-12 lg:items-center">
        <div aria-hidden className="blob absolute -right-20 -top-20 h-72 w-72 bg-[rgb(var(--berry)/0.25)] blur-3xl" />
        <div aria-hidden className="blob blob-2 absolute -bottom-28 -right-10 hidden h-72 w-72 bg-[rgb(var(--pista)/0.6)] blur-3xl lg:block" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-[1] px-7 pt-9 text-center sm:px-12 lg:order-2 lg:col-span-5 lg:py-16 lg:pl-4 lg:text-left"
        >
          <p className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-ink/60">say hi ✿</p>
          <h2 id="look-title" className="mt-3 font-display text-4xl italic leading-[1.05] sm:text-5xl">
            made you look <span className="not-italic text-accent">♡</span>
          </h2>
          <p className="mx-auto mt-4 max-w-sm text-base leading-relaxed text-ink/75 lg:mx-0">
            {touch ? "Tap anywhere around me — I'll look your way." : "Move your cursor around — I can't take my eyes off you."}
          </p>
        </motion.div>

        <div className="relative lg:order-1 lg:col-span-7">
          <div
            ref={boxRef}
            data-cursor="hi ♡"
            className="relative mx-auto aspect-square w-full max-w-[560px] [mask-image:radial-gradient(closest-side,#000_74%,transparent)] [-webkit-mask-image:radial-gradient(closest-side,#000_74%,transparent)]"
          >
            {/* the resting frame shows straight away; the canvas takes over once loaded */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src(0)} alt="Syahirella smiling, her eyes following your cursor" className="absolute inset-0 h-full w-full" />
            <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />
          </div>
          <span
            aria-hidden
            className={`floaty absolute bottom-6 right-6 rotate-[6deg] lg:right-10 rounded-2xl bg-[rgb(var(--butter))] px-4 py-2 font-display text-base italic shadow-lg transition-opacity duration-700 sm:text-lg ${ready ? "opacity-100" : "opacity-0"}`}
          >
            peekaboo ✿
          </span>
        </div>
      </div>
    </section>
  );
}
