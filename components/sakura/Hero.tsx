"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import type { SiteContent } from "@/lib/types";
import SmartImage from "../ui/SmartImage";
import { InstagramIcon, MailIcon, TikTokIcon } from "../ui/Icons";
import { goTo } from "../luxe/Smooth";
import Camera, { type CameraHandle } from "./Camera";
import { gust } from "./Petals";
import { Letters, Magnetic, Scribble, ease } from "./motion";

export type Photo = { src: string; caption: string; alt: string };
type Shot = { id: number; photo: Photo; left: number; top: number; r: number; stage: "print" | "rest" };

// cherry → rosewood → dusty rose, one shade per letter
const stops = [[114, 47, 55], [166, 93, 114], [217, 154, 174]];
function nameColor(i: number, n: number) {
  const t = n > 1 ? (i / (n - 1)) * 0.92 : 0;
  const [a, b, k] = t < 0.5 ? [stops[0], stops[1], t / 0.5] : [stops[1], stops[2], (t - 0.5) / 0.5];
  return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(",")})`;
}

export default function Hero({ site, photos, ready }: { site: SiteContent; photos: Photo[]; ready: boolean }) {
  const h = site.hero || {};
  const c = site.contact || {};
  const name = h.name || "Your Name";
  const tagline = site.sakura?.tagline || "Your brand, through my creative lens.";
  const niches = (h.eyebrow?.split("·")[1] || "Fashion, Beauty, Lifestyle & Travel").replace("&", ",").split(",").map((s) => s.trim()).filter(Boolean);

  // pointer tilt
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 70, damping: 18 });
  const smy = useSpring(my, { stiffness: 70, damping: 18 });
  const rotY = useTransform(smx, [-1, 1], [-14, 14]);
  const rotX = useTransform(smy, [-1, 1], [10, -10]);
  const px = useTransform(smx, [-1, 1], [-14, 14]);
  const py = useTransform(smy, [-1, 1], [-10, 10]);

  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const nameY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  const cam = useRef<CameraHandle>(null);
  const [shots, setShots] = useState<Shot[]>([]);
  const count = useRef(0);
  const onShot = () => {
    if (!photos.length) return;
    const photo = photos[count.current % photos.length];
    count.current++;
    const id = Date.now();
    const k = count.current;
    // scatter spots around the camera
    // [left %, top %, tilt] inside the camera stage
    const spots = [
      [10, 92, -9],
      [88, 96, 8],
      [30, 128, 5],
      [70, 132, -6],
      [50, 120, 3],
    ];
    const s = spots[(k - 1) % spots.length];
    setShots((all) => [...all.slice(-5), { id, photo, left: s[0], top: s[1], r: s[2] + (Math.random() * 6 - 3), stage: "print" }]);
    setTimeout(() => setShots((all) => all.map((sh) => (sh.id === id ? { ...sh, stage: "rest" } : sh))), 1500);
  };

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    gust();
    goTo(id);
  };
  const on = ready;
  const d = (n: number) => n;

  return (
    <section
      id="top"
      ref={ref}
      data-petals="1"
      data-folio="01"
      data-title="The Sakura Edit"
      data-bg="#FFF8F3"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        mx.set((e.clientX / window.innerWidth) * 2 - 1);
        my.set((e.clientY / window.innerHeight) * 2 - 1);
      }}
      className="relative overflow-hidden pb-24 pt-24 sm:pt-28"
    >
      <div aria-hidden className="pointer-events-none absolute -right-48 -top-40 h-[720px] w-[720px] rounded-full bg-sk-sakura/70 blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute -left-40 top-[40%] h-[520px] w-[520px] rounded-full bg-[#fde9e2] blur-[120px]" />

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-10">
        {/* masthead line */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={on ? { opacity: 1 } : {}}
          transition={{ duration: 1, delay: d(0.1) }}
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-sk-choco/15 pb-3 font-sksans text-[0.58rem] uppercase tracking-[0.34em] text-sk-choco/70"
        >
          <span>Vol. 01 — The Sakura Edit</span>
          <span className="text-sk-cherry">Singapore-based UGC &amp; lifestyle content creator</span>
          <span className="hidden md:inline">{niches.join(" · ")}</span>
        </motion.div>

        {/* oversized name */}
        <motion.h1 style={{ y: nameY }} className="relative z-[1] mt-3 text-center sm:mt-4">
          <span className="sr-only">
            {name} — Singapore-based UGC and lifestyle content creator
          </span>
          <span aria-hidden className="block whitespace-nowrap font-skdisplay text-[clamp(4.2rem,17.2vw,17.5rem)] font-normal italic leading-[0.86] tracking-[-0.045em] text-sk-cherry">
            {on ? <Letters text={name} animateNow delay={0.05} stagger={0.06} color={nameColor} /> : <span className="opacity-0">{name}</span>}
          </span>
        </motion.h1>

        <div className="relative z-[2] mt-6 grid items-start gap-12 lg:-mt-[3.2vw] lg:grid-cols-12 lg:gap-8">
          {/* portrait */}
          <motion.div style={{ y: portraitY }} className="relative order-3 mx-auto w-[72%] max-w-[330px] lg:order-1 lg:col-span-3 lg:mx-0 lg:mt-24 lg:w-full">
            <motion.div
              initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
              animate={on ? { clipPath: "inset(0% 0% 0% 0%)" } : {}}
              transition={{ duration: 1.5, delay: d(0.5), ease }}
              className="relative aspect-[3/4] overflow-hidden rounded-t-full border-[6px] border-sk-ivory shadow-[0_40px_70px_-35px_rgba(114,47,55,0.55)]"
            >
              {site.about?.photo && <SmartImage src={site.about.photo} alt={site.about.photoAlt || `${name}`} fill priority sizes="(min-width:1024px) 330px, 72vw" className="object-cover object-[50%_45%]" />}
            </motion.div>
            <motion.p initial={{ opacity: 0 }} animate={on ? { opacity: 1 } : {}} transition={{ delay: d(1.6) }} className="absolute -right-4 top-[42%] rotate-[-8deg] font-skhand text-[1.6rem] leading-none text-sk-rose sm:-right-10 lg:-top-12 lg:right-0">
              that&apos;s me ♡
              <Scribble d="M10 4 C 30 20, 20 34, 2 38" viewBox="0 0 40 42" className="ml-2 mt-1 h-10 w-8 text-sk-rose" delay={1.8} />
            </motion.p>
            <p className="mt-4 text-center font-sksans text-[0.56rem] uppercase tracking-[0.34em] text-sk-choco/60">Portrait · {h.location || "Singapore"}</p>
          </motion.div>

          {/* words */}
          <motion.div style={{ opacity: fade }} className="order-2 text-center lg:col-span-4 lg:mt-36 lg:text-left">
            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={on ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1.1, delay: d(0.8), ease }}
              className="font-skdisplay text-[clamp(2rem,3.6vw,3.3rem)] italic leading-[1.04] text-sk-choco"
            >
              {tagline}
            </motion.p>
            <motion.p initial={{ opacity: 0 }} animate={on ? { opacity: 1 } : {}} transition={{ duration: 1, delay: d(1.05) }} className="mx-auto mt-5 max-w-md font-skserif text-[1.3rem] leading-snug text-sk-choco/80 lg:mx-0">
              {h.headline} Singapore-based UGC &amp; lifestyle content for {niches.join(", ").replace(/, ([^,]*)$/, " & $1").toLowerCase()} brands.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 14 }} animate={on ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1, delay: d(1.2), ease }} className="mt-9 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <Magnetic>
                <a href="#work" onClick={go("work")} data-sk="Explore" className="group relative inline-flex overflow-hidden rounded-full bg-sk-cherry px-8 py-4 font-sksans text-[0.68rem] uppercase tracking-[0.3em] text-sk-ivory shadow-[0_18px_36px_-16px_rgba(114,47,55,0.85)]">
                  <span className="absolute inset-0 translate-y-full rounded-full bg-sk-rose transition-transform duration-500 ease-soft group-hover:translate-y-0" />
                  <span className="relative">Explore the portfolio</span>
                </a>
              </Magnetic>
              <Magnetic>
                <a href="#menu" onClick={go("menu")} data-sk="Open" className="inline-flex rounded-full border border-sk-cherry/70 px-7 py-[0.95rem] font-sksans text-[0.68rem] uppercase tracking-[0.3em] text-sk-cherry transition-colors duration-500 hover:bg-sk-cherry hover:text-sk-ivory">
                  Book a collaboration
                </a>
              </Magnetic>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={on ? { opacity: 1 } : {}} transition={{ delay: d(1.4), duration: 1 }} className="mt-8 flex items-center justify-center gap-5 text-sk-rose lg:justify-start">
              {c.instagram && (
                <a href={c.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="transition-colors hover:text-sk-cherry">
                  <InstagramIcon className="h-[18px] w-[18px]" />
                </a>
              )}
              {c.tiktok && (
                <a href={c.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok" className="transition-colors hover:text-sk-cherry">
                  <TikTokIcon className="h-[18px] w-[18px]" />
                </a>
              )}
              {c.email && (
                <a href={`mailto:${c.email}`} aria-label="Email" className="transition-colors hover:text-sk-cherry">
                  <MailIcon className="h-[18px] w-[18px]" />
                </a>
              )}
              {h.handle && <span className="font-skserif text-lg italic text-sk-choco/80">{h.handle}</span>}
            </motion.div>
          </motion.div>

          {/* camera stage */}
          <div className="relative order-1 mx-auto w-full max-w-[540px] [perspective:1300px] lg:order-3 lg:col-span-5 lg:mt-10 lg:max-w-none">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={on ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: d(1.7), duration: 0.9 }}
              className="pointer-events-none absolute right-0 top-4 z-[4] flex items-start gap-1 font-skhand text-[1.55rem] leading-none text-sk-rose sm:-top-12 sm:right-2 sm:text-[1.8rem]"
            >
              Go on, take a little snapshot!
              <Scribble d="M4 4 C 22 6, 30 18, 24 34 M24 34 L 18 26 M24 34 L 31 28" viewBox="0 0 40 40" className="mt-4 h-9 w-9 -scale-x-100 text-sk-rose" delay={2} />
            </motion.p>
            <div className="relative mx-auto mb-[44%] mt-20 lg:mt-10 w-[88%] pb-[66%] sm:mt-14 lg:mb-[40%]">
              <motion.div
                style={{ rotateX: rotX, rotateY: rotY, x: px, y: py }}
                initial={{ opacity: 0, y: 90, rotateZ: -8, scale: 0.9 }}
                animate={on ? { opacity: 1, y: 0, rotateZ: -4, scale: 1 } : {}}
                transition={{ duration: 1.6, delay: d(0.35), ease }}
                className="absolute inset-x-0 top-0 z-[3] [transform-style:preserve-3d]"
              >
                <div className="sk-bob [transform-style:preserve-3d]">
                  <Camera ref={cam} video={h.video} poster={h.poster} label={h.videoDescription} shots={count.current} onShot={onShot} />
                </div>
              </motion.div>

              {/* polaroids */}
              <AnimatePresence>
                {shots.map((s, i) => (
                  <motion.figure
                    key={s.id}
                    drag={s.stage === "rest"}
                    dragMomentum
                    whileDrag={{ scale: 1.06, zIndex: 20 }}
                    data-sk={s.stage === "rest" ? "Drag" : undefined}
                    initial={{ x: "-50%", y: "-100%", clipPath: "inset(100% 0% 0% 0%)", rotate: -4, left: "42%", top: "97%" }}
                    animate={
                      s.stage === "print"
                        ? { x: "-50%", y: "0%", clipPath: "inset(0% 0% 0% 0%)", rotate: -4, left: "42%", top: "97%", transition: { duration: 1.2, ease: [0.45, 0, 0.3, 1] } }
                        : { x: "-50%", y: "-50%", clipPath: "inset(-30% -30% -30% -30%)", rotate: s.r, left: `${s.left}%`, top: `${s.top}%`, transition: { type: "spring", stiffness: 70, damping: 15 } }
                    }
                    exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.4 } }}
                    style={{ zIndex: s.stage === "print" ? 2 : 4 + i }}
                    className="absolute w-[38%] cursor-grab bg-[#fffdfa] p-[2.6%] pb-[10%] shadow-[0_26px_44px_-20px_rgba(80,56,45,0.55)] active:cursor-grabbing"
                  >
                    <div className="sk-develop relative aspect-[4/5] overflow-hidden bg-[#2a2022]">
                      <SmartImage src={s.photo.src} alt={s.photo.alt} fill sizes="220px" draggable={false} className="object-cover object-[50%_30%]" />
                    </div>
                    <figcaption className="absolute bottom-[2%] left-0 right-0 truncate px-2 text-center font-skhand text-[clamp(0.95rem,1.6vw,1.25rem)] text-sk-choco">{s.photo.caption}</figcaption>
                  </motion.figure>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      <motion.button
        type="button"
        onClick={go("brands")}
        style={{ opacity: fade }}
        aria-label="Scroll to the next section"
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 lg:flex"
      >
        <span className="font-sksans text-[0.55rem] uppercase tracking-[0.4em] text-sk-choco/60">Scroll</span>
        <span className="relative h-12 w-px overflow-hidden bg-sk-choco/15">
          <span className="sk-scrollline absolute inset-x-0 top-0 h-1/2 bg-sk-rose" />
        </span>
      </motion.button>
    </section>
  );
}
