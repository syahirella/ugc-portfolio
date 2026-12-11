"use client";
import { useEffect, useRef } from "react";

/*
 * The signature falling sakura petals, rebuilt for depth.
 *  - Back canvas (behind the content): many small, sharp petals far away and
 *    mid-distance petals, all drifting on a breeze that changes direction.
 *  - Front canvas (in front of the content): only a few larger, softly blurred
 *    petals, kept to the left and right edges so they never cover text,
 *    videos or buttons.
 *  - Each petal turns in 3D (it narrows as it flips, and shows its paler back).
 *  - Petals near the cursor are blown gently aside; scrolling adds parallax.
 *  - Sections set how busy it is with data-petals="0…1" (fewer over content).
 *  - window.dispatchEvent(new Event("sakura:gust")) sends a cinematic gust.
 * Both canvases ignore the mouse completely (pointer-events: none).
 */

type P = {
  x: number; y: number; z: number; size: number;
  vx: number; vy: number; ex: number; ey: number;
  rot: number; vr: number; flip: number; vf: number; sway: number; sw: number;
  tint: number; gust: boolean; alive: boolean; fade: number; front: boolean;
};

const TINTS = [
  ["#FBE4EB", "#F2BFCD", "#E39BB0"],
  ["#FFF1F4", "#F7D3DD", "#EDB2C2"],
  ["#FCE8EC", "#F0B6C4", "#D98EA4"],
];

function sprite(tint: string[], blur: number, back = false) {
  const S = 96;
  const pad = blur * 3;
  const c = document.createElement("canvas");
  c.width = c.height = S + pad * 2;
  const g = c.getContext("2d")!;
  g.translate(c.width / 2, c.height / 2 + S * 0.42);
  if (blur) g.filter = `blur(${blur}px)`;
  const h = S * 0.86;
  const w = S * 0.36;
  const path = new Path2D();
  path.moveTo(0, 0);
  path.bezierCurveTo(-w * 1.15, -h * 0.25, -w * 1.05, -h * 0.86, -w * 0.42, -h);
  path.quadraticCurveTo(-w * 0.12, -h * 0.9, 0, -h * 0.84);
  path.quadraticCurveTo(w * 0.12, -h * 0.9, w * 0.42, -h);
  path.bezierCurveTo(w * 1.05, -h * 0.86, w * 1.15, -h * 0.25, 0, 0);
  const grad = g.createLinearGradient(0, 0, 0, -h);
  if (back) {
    grad.addColorStop(0, tint[1]);
    grad.addColorStop(1, "#FFF6F8");
  } else {
    grad.addColorStop(0, tint[2]);
    grad.addColorStop(0.35, tint[1]);
    grad.addColorStop(1, tint[0]);
  }
  g.fillStyle = grad;
  g.fill(path);
  if (!blur) {
    g.strokeStyle = "rgba(166,93,114,0.12)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, -2);
    g.quadraticCurveTo(-2, -h * 0.5, 0, -h * 0.82);
    g.stroke();
  }
  return c;
}

export default function Petals() {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const back = backRef.current!;
    const front = frontRef.current!;
    const bg = back.getContext("2d")!;
    const fg = front.getContext("2d")!;
    const mobile = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    const MAXB = mobile ? 26 : 58;
    const MAXF = mobile ? 2 : 7;

    const sharp = TINTS.map((t) => sprite(t, 0));
    const backs = TINTS.map((t) => sprite(t, 0, true));
    const soft = TINTS.map((t) => sprite(t, mobile ? 2 : 4));

    let W = 0, H = 0, dpr = 1;
    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth;
      H = window.innerHeight;
      for (const c of [back, front]) {
        c.width = W * dpr;
        c.height = H * dpr;
      }
    };
    size();

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const make = (front: boolean, initial: boolean, gust = false): P => {
      const z = front ? rnd(1.2, 1.7) : Math.pow(Math.random(), 0.8);
      const edge = Math.random() < 0.5 ? rnd(-0.05, 0.12) : rnd(0.88, 1.05);
      return {
        x: gust ? rnd(-0.3, -0.02) * W : front ? edge * W : rnd(-0.1, 1.05) * W,
        y: gust ? rnd(-0.1, 0.9) * H : initial ? rnd(-0.1, 1) * H : rnd(-0.25, -0.05) * H,
        z,
        size: front ? rnd(30, 46) : 7 + z * 13 + rnd(-2, 3),
        vx: 0, vy: 0, ex: 0, ey: 0,
        rot: rnd(0, Math.PI * 2), vr: rnd(-0.9, 0.9),
        flip: rnd(0, Math.PI * 2), vf: rnd(0.8, 2.4) * (Math.random() < 0.5 ? -1 : 1),
        sway: rnd(0, Math.PI * 2), sw: rnd(0.5, 1.3),
        tint: Math.floor(Math.random() * TINTS.length),
        gust, alive: true, fade: initial ? 1 : 0, front,
      };
    };
    const petals: P[] = Array.from({ length: MAXB }, () => make(false, true));
    const fronts: P[] = Array.from({ length: MAXF }, () => make(true, true));
    let gusts: P[] = [];

    // breeze
    let wind = 0.35, windTarget = 0.5, nextShift = 0;
    // density from the section in the middle of the screen
    let density = 1, densityTarget = 1;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (densityTarget = parseFloat((e.target as HTMLElement).dataset.petals || "0.6"))),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll("[data-petals]").forEach((el) => io.observe(el));

    // pointer
    let px = -9999, py = -9999, pvx = 0, pvy = 0, lastPx = 0, lastPy = 0, lastT = 0;
    const onMove = (e: PointerEvent) => {
      const t = performance.now();
      const dt = Math.max(8, t - lastT);
      pvx = ((e.clientX - lastPx) / dt) * 16;
      pvy = ((e.clientY - lastPy) / dt) * 16;
      lastPx = px = e.clientX;
      lastPy = py = e.clientY;
      lastT = t;
    };
    const onLeave = () => (px = py = -9999);
    // scroll parallax
    let lastScroll = window.scrollY, scrollDy = 0;
    const onScroll = () => {
      scrollDy += window.scrollY - lastScroll;
      lastScroll = window.scrollY;
    };
    const onGust = () => {
      gusts = gusts.concat(Array.from({ length: mobile ? 14 : 34 }, () => make(Math.random() < 0.18, false, true)));
      windTarget = 1.6;
      nextShift = performance.now() + 2200;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", size);
    window.addEventListener("sakura:gust", onGust);

    let raf = 0, prev = performance.now(), visible = true;
    const vis = () => {
      visible = document.visibilityState === "visible";
      if (visible) {
        prev = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", vis);

    const step = (p: P, dt: number, t: number, sDy: number) => {
      const depth = p.front ? 1.6 : 0.35 + p.z * 0.75;
      p.sway += dt * p.sw;
      const sway = Math.sin(p.sway) * (0.5 + p.z * 0.7);
      const gx = p.gust ? 6 + p.z * 4 : 0;
      p.vx += ((wind * depth + sway + gx) - p.vx) * Math.min(1, dt * 1.6);
      p.vy += ((0.45 + p.z * 0.75) * (p.front ? 1.5 : 1) + Math.cos(p.sway * 0.7) * 0.18 - p.vy) * Math.min(1, dt * 1.2);
      // cursor: blow petals aside and carry a little of its movement
      const dx = p.x - px, dy = p.y - py;
      const d2 = dx * dx + dy * dy;
      const R = p.front ? 170 : 130;
      if (d2 < R * R) {
        const d = Math.sqrt(d2) || 1;
        const k = (1 - d / R) * 2.4;
        p.ex += (dx / d) * k + pvx * 0.04;
        p.ey += (dy / d) * k + pvy * 0.04;
        p.vf += 0.08 * Math.sign(p.vf);
      }
      p.ex *= 0.93;
      p.ey *= 0.93;
      p.vf += (Math.sign(p.vf) * 1.4 - p.vf) * 0.01;
      p.x += (p.vx + p.ex) * dt * 60 * 0.5;
      p.y += (p.vy + p.ey) * dt * 60 * 0.5 - sDy * (p.front ? 0.45 : p.z * 0.18);
      p.rot += p.vr * dt;
      p.flip += p.vf * dt;
      if (p.fade < 1) p.fade = Math.min(1, p.fade + dt * 0.8);
      void t;
    };

    const draw = (g: CanvasRenderingContext2D, p: P, alpha: number, blurred: boolean) => {
      const fx = Math.cos(p.flip);
      const sx = Math.max(0.12, Math.abs(fx));
      const s = p.size / 96;
      const img = blurred ? soft[p.tint] : fx < 0 ? backs[p.tint] : sharp[p.tint];
      g.globalAlpha = alpha * p.fade * (0.75 + 0.25 * sx);
      g.setTransform(
        dpr * Math.cos(p.rot) * s * sx,
        dpr * Math.sin(p.rot) * s * sx,
        dpr * -Math.sin(p.rot) * s * (0.85 + 0.15 * Math.abs(Math.sin(p.flip * 0.5))),
        dpr * Math.cos(p.rot) * s * (0.85 + 0.15 * Math.abs(Math.sin(p.flip * 0.5))),
        dpr * p.x,
        dpr * p.y,
      );
      g.drawImage(img, -img.width / 2, -img.height / 2);
    };

    const loop = (t: number) => {
      if (!visible) return;
      const dt = Math.min(0.05, (t - prev) / 1000);
      prev = t;
      if (t > nextShift) {
        windTarget = rnd(-0.35, 1.05);
        nextShift = t + rnd(5000, 11000);
      }
      wind += (windTarget - wind) * dt * 0.35;
      density += (densityTarget - density) * dt * 1.2;
      pvx *= 0.9;
      pvy *= 0.9;
      const sDy = scrollDy;
      scrollDy = 0;

      bg.setTransform(1, 0, 0, 1, 0, 0);
      bg.clearRect(0, 0, back.width, back.height);
      fg.setTransform(1, 0, 0, 1, 0, 0);
      fg.clearRect(0, 0, front.width, front.height);

      const activeB = Math.round(MAXB * (0.25 + 0.75 * density));
      petals.forEach((p, i) => {
        step(p, dt, t, sDy);
        const off = p.y > H + 40 || p.x > W + 60 || p.x < -80 || p.y < -H * 0.4;
        if (off) {
          if (i < activeB) Object.assign(p, make(false, false));
          else p.alive = false;
        } else if (!p.alive && i < activeB) Object.assign(p, make(false, false));
        if (p.alive) draw(bg, p, 0.45 + p.z * 0.5, false);
      });
      const activeF = Math.round(MAXF * density);
      fronts.forEach((p, i) => {
        step(p, dt, t, sDy);
        if (p.y > H + 80 || p.x > W + 80 || p.x < -100 || p.y < -H * 0.5) {
          if (i < activeF) Object.assign(p, make(true, false));
          else p.alive = false;
        } else if (!p.alive && i < activeF) Object.assign(p, make(true, false));
        // keep the near petals at the edges, away from content
        if (p.alive) {
          const edge = Math.min(p.x, W - p.x) / W;
          const a = edge < 0.14 ? 0.55 : Math.max(0, 0.55 - (edge - 0.14) * 6);
          if (a > 0.01) draw(fg, p, a, true);
        }
      });
      gusts = gusts.filter((p) => {
        step(p, dt, t, sDy);
        p.fade = 1;
        if (p.x > W + 80 || p.y > H + 80) return false;
        draw(p.front ? fg : bg, p, p.front ? 0.5 : 0.85, p.front);
        return true;
      });
      bg.globalAlpha = fg.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", size);
      window.removeEventListener("sakura:gust", onGust);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  return (
    <>
      <canvas ref={backRef} aria-hidden className="pointer-events-none fixed inset-0 z-[1] h-full w-full" />
      <canvas ref={frontRef} aria-hidden className="pointer-events-none fixed inset-0 z-[46] h-full w-full" />
    </>
  );
}

export const gust = () => window.dispatchEvent(new Event("sakura:gust"));
