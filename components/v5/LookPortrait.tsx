"use client";
import { useEffect, useRef } from "react";

/*
 * Her eyes follow the visitor's cursor (or finger).
 * It scrubs the frames of the uploaded look-around clip (public/uploads/look-cutout,
 * cut out of the white background): each direction is a frame in the clip,
 * and moving between nearby directions plays the real frames in between, so
 * the eyes lead and the head follows just like in the video. Long jumps
 * melt across. The first and last frames match, so the clip loops.
 * `mirror` flips the clip, so she looks to the screen's left instead.
 */

const FRAMES = 97; // public/uploads/look-cutout/00.webp … 96.webp
const RING = FRAMES - 1; // frame 96 is the same pose as frame 0
const src = (i: number) => `/uploads/look-cutout/${String(i).padStart(2, "0")}.webp`;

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

type Props = {
  className?: string;
  alt: string;
  mirror?: boolean;
  /** how far down the frame her eyes are (0–1) */
  faceY?: number;
  onReady?: () => void;
};

export default function LookPortrait({ className = "", alt, mirror = false, faceY = 0.3, onReady }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!box || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;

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
      ctx.setTransform(mirror ? -1 : 1, 0, 0, 1, mirror ? w : 0, 0);
      if (under >= 0 && ok(under) && a < 1) {
        ctx.drawImage(imgs[under], 0, 0, w, w);
        ctx.globalAlpha = a;
      }
      ctx.drawImage(imgs[i], 0, 0, w, w);
      ctx.globalAlpha = 1;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      shown = i;
      // the frames are see-through, so the placeholder must go
      if (imgRef.current) imgRef.current.style.visibility = "hidden";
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
          if (loaded >= FRAMES) onReady?.();
        };
        img.src = src(i);
        imgs[i] = img;
      });
    };

    const aim = (clientX: number, clientY: number) => {
      const r = box.getBoundingClientRect();
      // her face sits a little above the middle of the frame
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * faceY;
      const reach = Math.max(260, Math.min(window.innerWidth, window.innerHeight) * 0.45);
      const dx = ((clientX - cx) / reach) * (mirror ? -1 : 1);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mirror, faceY]);

  return (
    <div ref={boxRef} className={className}>
      {/* the resting frame shows straight away; the canvas takes over once loaded */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={imgRef} src={src(0)} alt={alt} draggable={false} className={`absolute inset-0 h-full w-full select-none ${mirror ? "-scale-x-100" : ""}`} />
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />
    </div>
  );
}
