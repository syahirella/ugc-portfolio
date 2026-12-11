"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import type { SiteContent } from "@/lib/types";
import { InstagramIcon, TikTokIcon, MailIcon } from "../ui/Icons";
import Camera, { type CameraHandle } from "./Camera";
import { goTo } from "./Smooth";
import { Caps, Spark, Tape, ease } from "./ui";

type Snap = { id: number; src: string; r: number; x: number };

export default function Hero({ site, delay = 0 }: { site: SiteContent; delay?: number }) {
  const h = site.hero || {};
  const c = site.contact || {};
  const name = h.name || "Your Name";
  const items = (site.portfolio?.items || []).filter((i) => i?.show !== false && i?.poster);
  const niches = (h.eyebrow?.split("·")[1] || "Fashion, Beauty, Lifestyle & Travel").replace("&", ",").split(",").map((s) => s.trim()).filter(Boolean);

  // pointer parallax for the camera stage
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 60, damping: 18 });
  const smy = useSpring(my, { stiffness: 60, damping: 18 });
  const rotY = useTransform(smx, [-1, 1], [-9, 9]);
  const rotX = useTransform(smy, [-1, 1], [7, -7]);
  const useFar = (d: number) => ({ x: useTransform(smx, [-1, 1], [-d, d]), y: useTransform(smy, [-1, 1], [-d, d]) });
  const p1 = useFar(18);
  const p2 = useFar(30);
  const p3 = useFar(12);

  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end start"] });
  const lift = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const cam = useRef<CameraHandle>(null);
  const [snaps, setSnaps] = useState<Snap[]>([]);
  const shutter = () => {
    const src = cam.current?.snap();
    if (!src) return;
    setSnaps((s) => [...s.slice(-3), { id: Date.now(), src, r: Math.random() * 16 - 8, x: Math.random() * 60 - 30 }]);
  };

  const d = (n: number) => delay + n;

  return (
    <section
      id="top"
      ref={section}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        mx.set((e.clientX / window.innerWidth) * 2 - 1);
        my.set((e.clientY / window.innerHeight) * 2 - 1);
      }}
      className="relative overflow-hidden"
    >
      {/* soft light */}
      <div aria-hidden className="absolute -right-40 -top-40 h-[640px] w-[640px] rounded-full bg-lx-blush blur-[110px]" />
      <div aria-hidden className="absolute -bottom-52 -left-40 h-[520px] w-[520px] rounded-full bg-lx-linen blur-[120px]" />

      <div className="relative mx-auto grid min-h-[100svh] max-w-[1320px] items-center gap-14 px-6 pb-20 pt-32 sm:px-10 lg:grid-cols-12 lg:gap-8 lg:pt-28">
        <motion.div style={{ y: lift, opacity: fade }} className="relative z-[2] text-center lg:col-span-6 lg:text-left">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: d(0.1), ease }} className="flex items-center justify-center gap-4 lg:justify-start">
            <span className="hidden h-px w-10 bg-lx-mocha/50 lg:block" />
            <Caps className="text-lx-mocha">Content &amp; UGC Creator{h.location ? ` · ${h.location}` : ""}</Caps>
          </motion.div>

          <h1 className="mt-6">
            <span className="sr-only">{name} — UGC Portfolio</span>
            <motion.span
              aria-hidden
              className="block font-lxscript text-[clamp(4.4rem,15vw,9.6rem)] leading-[0.95] text-lx-espresso [text-shadow:0_1px_0_rgba(255,255,255,0.6)]"
              initial={{ clipPath: "inset(-30% 100% -30% 0%)" }}
              animate={{ clipPath: "inset(-30% -5% -30% 0%)" }}
              transition={{ duration: 1.6, delay: d(0.2), ease: [0.65, 0, 0.35, 1] }}
            >
              {name}
            </motion.span>
            <motion.span
              aria-hidden
              className="mt-6 block font-lxsans text-[clamp(0.95rem,2.4vw,1.5rem)] font-light uppercase text-lx-mauve"
              initial={{ opacity: 0, letterSpacing: "0.2em" }}
              animate={{ opacity: 1, letterSpacing: "0.62em" }}
              transition={{ duration: 1.6, delay: d(0.9), ease }}
            >
              UGC Portfolio
            </motion.span>
          </h1>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: d(1.2), ease }} className="mx-auto mt-8 max-w-md font-lxserif text-[1.55rem] font-light italic leading-snug text-lx-espresso/85 lg:mx-0">
            {h.headline}
          </motion.p>

          <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: d(1.35) }} className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 lg:justify-start">
            {niches.map((n, i) => (
              <li key={n} className="flex items-center gap-4 font-lxsans text-[0.68rem] uppercase tracking-[0.3em] text-lx-mocha">
                {i > 0 && <Spark className="h-2 w-2 text-lx-rose" />}
                {n}
              </li>
            ))}
          </motion.ul>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: d(1.5), ease }} className="mt-10 flex flex-wrap items-center justify-center gap-6 lg:justify-start">
            <a
              href="#contact"
              onClick={(e) => (e.preventDefault(), goTo("contact"))}
              className="group relative overflow-hidden rounded-full bg-lx-espresso px-8 py-4 font-lxsans text-[0.7rem] uppercase tracking-[0.32em] text-lx-ivory"
            >
              <span className="absolute inset-0 -translate-x-full bg-lx-mauve transition-transform duration-700 ease-soft group-hover:translate-x-0" />
              <span className="relative">{h.ctaLabel || "Work with me"}</span>
            </a>
            <a href="#work" onClick={(e) => (e.preventDefault(), goTo("work"))} className="group font-lxsans text-[0.7rem] uppercase tracking-[0.32em] text-lx-espresso">
              {h.secondaryCtaLabel || "View my work"}
              <span className="mt-1.5 block h-px w-full origin-left bg-lx-espresso/60 transition-transform duration-500 group-hover:scale-x-50" />
            </a>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: d(1.7) }} className="mt-10 flex items-center justify-center gap-5 text-lx-mocha lg:justify-start">
            {c.instagram && (
              <a href={c.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="transition-colors hover:text-lx-espresso">
                <InstagramIcon className="h-[18px] w-[18px]" />
              </a>
            )}
            {c.tiktok && (
              <a href={c.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok" className="transition-colors hover:text-lx-espresso">
                <TikTokIcon className="h-[18px] w-[18px]" />
              </a>
            )}
            {c.email && (
              <a href={`mailto:${c.email}`} aria-label="Email" className="transition-colors hover:text-lx-espresso">
                <MailIcon className="h-[18px] w-[18px]" />
              </a>
            )}
            {h.handle && <span className="font-lxserif text-lg italic">{h.handle}</span>}
          </motion.div>
        </motion.div>

        {/* camera stage */}
        <div className="relative mx-auto w-full max-w-[560px] [perspective:1400px] lg:col-span-6 lg:max-w-none">
          <div className="relative mx-auto aspect-[1.05] w-full max-w-[620px]">
            {items[0]?.poster && (
              <motion.figure style={p1} initial={{ opacity: 0, rotate: -20, y: 60 }} animate={{ opacity: 1, rotate: -9, y: 0 }} transition={{ duration: 1.4, delay: d(0.6), ease }} className="absolute left-[2%] top-[2%] w-[36%] bg-white p-[2.4%] pb-[9%] shadow-[0_20px_40px_-20px_rgba(70,40,40,0.45)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={items[0].poster} alt="" className="aspect-[4/5] w-full object-cover" />
                <Tape className="-top-3 left-1/2 -translate-x-1/2 rotate-[-4deg]" />
                <figcaption className="absolute bottom-[1.5%] left-0 right-0 text-center font-lxscript text-[clamp(1rem,2vw,1.4rem)] text-lx-mocha">{items[0].brand}</figcaption>
              </motion.figure>
            )}
            {items[3]?.poster && (
              <motion.figure style={p3} initial={{ opacity: 0, rotate: 20, y: 60 }} animate={{ opacity: 1, rotate: 7, y: 0 }} transition={{ duration: 1.4, delay: d(0.75), ease }} className="absolute right-[1%] top-[0%] w-[33%] bg-white p-[2.4%] pb-[9%] shadow-[0_20px_40px_-20px_rgba(70,40,40,0.45)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={items[3].poster} alt="" className="aspect-[4/5] w-full object-cover" />
                <Tape className="-top-3 left-1/2 -translate-x-1/2 rotate-[5deg] !bg-lx-linen/80" />
                <figcaption className="absolute bottom-[1.5%] left-0 right-0 text-center font-lxscript text-[clamp(1rem,2vw,1.4rem)] text-lx-mocha">{items[3].brand}</figcaption>
              </motion.figure>
            )}

            {/* stickers */}
            <motion.svg style={p2} viewBox="0 0 24 24" aria-hidden className="lx-float absolute left-[40%] top-[6%] z-[3] h-[8%] w-[8%] text-lx-rose drop-shadow">
              <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.6 4.5c2.1 0 3.5 1.2 4.4 2.6.9-1.4 2.3-2.6 4.4-2.6 3.6 0 5.7 3.9 4.2 7.3C19.5 16.4 12 21 12 21Z" fill="currentColor" stroke="white" strokeWidth="1.5" />
            </motion.svg>
            <motion.div style={p2} aria-hidden className="lx-float-2 absolute bottom-[10%] right-[2%] z-[3] h-[9%] w-[9%] text-[#e9d29a] drop-shadow">
              <svg viewBox="0 0 24 24" className="h-full w-full">
                <path d="m12 2 2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8Z" fill="currentColor" stroke="white" strokeWidth="1.4" strokeLinejoin="round" />
              </svg>
            </motion.div>
            <Spark className="lx-twinkle absolute left-[6%] top-[58%] z-[3] h-[4%] w-[4%] text-lx-gold" />
            <Spark className="lx-twinkle-2 absolute right-[12%] top-[42%] z-[3] h-[3%] w-[3%] text-lx-mauve" />

            <motion.div
              style={{ rotateX: rotX, rotateY: rotY }}
              initial={{ opacity: 0, y: 80, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1.5, delay: d(0.4), ease }}
              className="absolute left-[8%] top-[30%] z-[2] w-[84%]"
            >
              <div className="lx-bob">
                <Camera ref={cam} video={h.video} poster={h.poster} label={h.videoDescription} onShutter={shutter} />
              </div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: d(2.2), duration: 1 }}
                className="mt-6 text-center font-lxscript text-2xl text-lx-mocha"
              >
                tap the camera for a snapshot ♡
              </motion.p>
            </motion.div>

            {/* snapshots fall out of the camera */}
            <AnimatePresence>
              {snaps.map((s, i) => (
                <motion.figure
                  key={s.id}
                  drag
                  dragMomentum
                  data-lx="Drag"
                  initial={{ opacity: 0, scale: 0.4, x: 0, y: -40, rotate: 0 }}
                  animate={{ opacity: 1, scale: 1, x: s.x + i * 14, y: 0, rotate: s.r }}
                  exit={{ opacity: 0, scale: 0.7, transition: { duration: 0.3 } }}
                  transition={{ type: "spring", stiffness: 120, damping: 14 }}
                  className="absolute bottom-[-6%] left-[30%] z-[4] w-[30%] cursor-grab bg-white p-[2%] pb-[8%] shadow-[0_24px_40px_-18px_rgba(70,40,40,0.55)] active:cursor-grabbing"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.src} alt="Snapshot from the showreel" draggable={false} className="lx-develop aspect-[6/5] w-full object-cover" />
                  <figcaption className="absolute bottom-[1%] left-0 right-0 text-center font-lxscript text-[clamp(0.9rem,1.8vw,1.2rem)] text-lx-mocha">snap ♡</figcaption>
                </motion.figure>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <motion.div style={{ opacity: fade }} aria-hidden className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 lg:flex">
        <Caps className="text-lx-mocha/70">Scroll</Caps>
        <span className="relative h-12 w-px overflow-hidden bg-lx-mocha/20">
          <span className="lx-scrollline absolute inset-x-0 top-0 h-1/2 bg-lx-mocha" />
        </span>
      </motion.div>
    </section>
  );
}
