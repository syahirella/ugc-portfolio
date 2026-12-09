"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { SiteContent } from "@/lib/types";
import SmartImage from "../ui/SmartImage";
import { ArrowIcon, PauseIcon, PlayIcon } from "../ui/Icons";

const ease = [0.22, 1, 0.36, 1] as const;
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease },
});

export default function Hero({ hero }: { hero: SiteContent["hero"] }) {
  const h = hero || {};
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  // Autoplay (muted) unless the visitor prefers reduced motion.
  // (Started here instead of the autoPlay attribute, so reduced-motion is respected.)
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || prefersReduced) v.pause();
    else v.play().catch(() => {});
  }, [reduce, h.video]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const nameParts = (h.name || "Your Name").split(" ");
  const first = nameParts.slice(0, Math.ceil(nameParts.length / 2)).join(" ");
  const last = nameParts.slice(Math.ceil(nameParts.length / 2)).join(" ");

  return (
    <section aria-label="Introduction" className="container-site relative pt-24 sm:pt-32 lg:pt-36">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-24 -z-0 h-[520px] w-[520px] rounded-full bg-soft opacity-90 blur-3xl sm:h-[680px] sm:w-[680px]" />
      <div aria-hidden className="pointer-events-none absolute -left-48 top-[55%] -z-0 h-[380px] w-[380px] rounded-full bg-accent/20 blur-3xl" />
      <div className="relative grid grid-cols-12 gap-x-4 gap-y-7 lg:grid-rows-[auto_auto] lg:gap-x-10 lg:gap-y-0">
        {/* Name — first on every screen size */}
        <div className="col-span-12 self-end lg:col-span-7 lg:row-start-1">
          <motion.p {...rise(0)} className="eyebrow mb-5 sm:mb-7">
            {h.eyebrow}
          </motion.p>
          <motion.h1
            {...rise(0.08)}
            className="font-display text-[clamp(3.6rem,15vw,9.5rem)] leading-[0.88]"
          >
            {first}
            {last && (
              <>
                <br />
                <em className="text-accent">{last}</em>
              </>
            )}
          </motion.h1>
        </div>

        {/* Headline + buttons — under the video on phones, under the name on desktop */}
        <div className="order-3 col-span-12 lg:order-none lg:col-span-7 lg:row-start-2 lg:pb-6">
          <motion.p
            {...rise(0.18)}
            className="max-w-xl text-lg lg:mt-8 leading-relaxed text-ink/80 sm:text-xl"
          >
            {h.headline}
          </motion.p>

          <motion.div {...rise(0.26)} className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#contact" className="btn-primary group">
              {h.ctaLabel || "Work with me"}
              <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
            {h.secondaryCtaLabel && (
              <a href="#work" className="btn-ghost">
                {h.secondaryCtaLabel}
              </a>
            )}
          </motion.div>

          <motion.dl {...rise(0.34)} className="mt-10 flex flex-wrap gap-x-8 gap-y-2 text-sm text-muted">
            {h.handle && (
              <div className="flex gap-2">
                <dt className="sr-only">Handle</dt>
                <dd>{h.handle}</dd>
              </div>
            )}
            {h.location && (
              <div className="flex gap-2">
                <dt className="sr-only">Based in</dt>
                <dd>Based in {h.location}</dd>
              </div>
            )}
          </motion.dl>
        </div>

        {/* Video */}
        <motion.div
          initial={{ opacity: 0, y: 30, rotate: 0 }}
          animate={{ opacity: 1, y: 0, rotate: 1.5 }}
          transition={{ duration: 1.1, delay: 0.15, ease }}
          className="order-2 col-span-12 mx-auto w-[min(60vw,300px)] sm:w-[320px] lg:order-none lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:mr-0 lg:w-full lg:max-w-[340px] lg:self-center"
        >
          <div aria-hidden className="absolute -inset-x-5 bottom-6 top-14 -z-10 rounded-b-[40px] rounded-t-full bg-soft sm:-inset-x-8" />
          <div aria-hidden className="absolute -left-4 top-6 z-10 rotate-[-8deg] rounded-full bg-accent px-3 py-1.5 text-[0.66rem] font-medium uppercase tracking-[0.14em] text-white shadow-lg">✦ UGC creator</div>
          <div
            className="relative aspect-[9/16] overflow-hidden rounded-[28px] bg-surface shadow-[0_30px_80px_-30px_rgb(var(--ink)/0.45)]"
          >
            {h.video && (
              <video
                ref={videoRef}
                className="absolute inset-0 h-full w-full object-cover"
                src={h.video}
                muted
                loop
                playsInline
                preload="auto"
                aria-label={h.videoDescription || "Showreel"}
                onPlaying={() => {
                  setPlaying(true);
                  setStarted(true);
                }}
                onPause={() => setPlaying(false)}
              />
            )}
            {h.poster && (
              <SmartImage
                src={h.poster}
                alt=""
                fill
                priority
                sizes="(min-width: 1024px) 340px, (min-width: 640px) 320px, 60vw"
                className={`object-cover transition-opacity duration-700 ${started ? "opacity-0" : "opacity-100"}`}
              />
            )}
            {h.video && (
              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? "Pause showreel" : "Play showreel"}
                className="absolute bottom-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-bg/85 text-ink backdrop-blur transition hover:bg-bg"
              >
                {playing ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
              </button>
            )}
          </div>
          <p className="eyebrow mt-4 text-center lg:text-right">Now playing · Showreel</p>
        </motion.div>
      </div>
    </section>
  );
}
