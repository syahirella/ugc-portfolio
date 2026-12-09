"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { SiteContent, StatItem } from "@/lib/types";
import SmartImage from "../ui/SmartImage";
import { ArrowIcon, PauseIcon, PlayIcon, SoundOffIcon, SoundOnIcon } from "../ui/Icons";
import Magnetic from "../v2/Magnetic";
import { CountUp } from "../sections/Stats";
import { Playfair_Display } from "next/font/google";

// An elegant italic for the name with a clear, easy-to-read "y".
const nameFont = Playfair_Display({ subsets: ["latin"], style: "italic", weight: "500", display: "swap" });

const ease = [0.22, 1, 0.36, 1] as const;
const tile = (d: number) => ({
  initial: { opacity: 0, y: 40, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 0.9, delay: d, ease },
});

export default function HeroV3({ hero, stat }: { hero: SiteContent["hero"]; stat?: StatItem }) {
  const h = hero || {};
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(true);
  const userMuted = useRef(false); // the visitor turned sound off themselves

  // Play with sound. Browsers only allow sound after the visitor has clicked or
  // tapped the page, so if it's blocked we play silently and switch the sound on
  // at their first click / tap / key press anywhere.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (reduce || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.pause();
      return;
    }
    v.muted = false;
    v.play()
      .then(() => setMuted(false))
      .catch(() => {
        v.muted = true;
        setMuted(true);
        v.play().catch(() => {});
      });

    const unlock = (e: Event) => {
      if ((e.target as Element | null)?.closest?.("[data-hero-video]")) return; // the video's own tap handles it
      if (userMuted.current || !v.muted) return;
      v.muted = false;
      setMuted(false);
      if (v.paused) v.play().catch(() => {});
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [reduce, h.video]);

  // Stay quiet when a portfolio video starts, and pause while scrolled away.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onOther = () => v.pause();
    window.addEventListener("ugc:video-play", onOther);
    let wasPlaying = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) {
        if (!v.paused) {
          wasPlaying = true;
          v.pause();
        }
      } else if (wasPlaying) {
        v.play().catch(() => {});
        wasPlaying = false;
      }
    }, { threshold: 0.25 });
    io.observe(v);
    return () => {
      window.removeEventListener("ugc:video-play", onOther);
      io.disconnect();
    };
  }, [h.video]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    // First tap on a silent video turns the sound on instead of pausing it.
    if (v.muted && !userMuted.current) {
      v.muted = false;
      setMuted(false);
      if (v.paused) v.play().catch(() => {});
      return;
    }
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };
  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    userMuted.current = v.muted;
    setMuted(v.muted);
    if (!v.muted && v.paused) v.play().catch(() => {});
  };

  return (
    <section aria-label="Introduction" className="container-site pb-16 pt-24 sm:pt-28">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12 lg:grid-rows-[auto_auto_auto]">
        {/* Name tile */}
        <motion.div {...tile(0)} className="relative col-span-2 overflow-hidden rounded-[32px] bg-soft p-7 sm:p-10 lg:col-span-7 lg:row-span-2">
          <div aria-hidden className="blob absolute -right-16 -top-16 h-64 w-64 bg-[rgb(var(--berry)/0.45)] blur-2xl" />
          <div aria-hidden className="blob blob-2 absolute -bottom-20 left-10 h-56 w-56 bg-[rgb(var(--pista))] blur-2xl" />
          <div className="relative">
            <p className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-ink/70">{h.eyebrow}</p>
            <h1 className={`name-gradient -ml-[0.1em] mt-5 inline-block pb-[0.2em] pl-[0.1em] pr-[0.12em] text-[clamp(3.6rem,14vw,8.8rem)] leading-[1] tracking-[-0.02em] ${nameFont.className}`}>
              {h.name || "Your Name"}
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/80 sm:text-xl">{h.headline}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Magnetic>
                <a href="#contact" className="btn-primary group shadow-[0_12px_30px_-12px_rgb(var(--accent)/0.7)]">
                  {h.ctaLabel || "Work with me"} <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </a>
              </Magnetic>
              {h.secondaryCtaLabel && (
                <Magnetic>
                  <a href="#work" className="btn border border-ink/15 bg-bg/70 text-ink backdrop-blur hover:border-accent">
                    {h.secondaryCtaLabel}
                  </a>
                </Magnetic>
              )}
            </div>
          </div>
        </motion.div>

        {/* Video tile */}
        <motion.div {...tile(0.12)} className="relative col-span-2 row-span-1 lg:col-span-5 lg:row-span-3">
          <div
            data-hero-video
            data-cursor={muted ? "Sound" : playing ? "Pause" : "Play"}
            onClick={toggle}
            className="relative mx-auto aspect-[9/16] max-h-[78vh] overflow-hidden rounded-[32px] bg-soft shadow-[0_30px_70px_-30px_rgb(var(--ink)/0.5)] lg:h-full lg:max-h-none lg:w-full lg:aspect-auto lg:min-h-[640px]"
          >
            {h.video && (
              <video
                ref={videoRef}
                src={h.video}
                className="absolute inset-0 h-full w-full object-cover"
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
            {h.poster && <SmartImage src={h.poster} alt="" fill priority sizes="(min-width:1024px) 480px, 90vw" className={`object-cover transition-opacity duration-700 ${started ? "opacity-0" : ""}`} />}
            <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-bg/85 px-3 py-1.5 text-[0.68rem] font-medium uppercase tracking-[0.14em] backdrop-blur">
              <span className={`h-2 w-2 rounded-full ${playing ? "animate-pulse bg-accent" : "bg-ink/40"}`} /> Showreel
            </span>
            {h.video && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggle();
                }}
                aria-label={playing ? "Pause showreel" : "Play showreel"}
                className="absolute bottom-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-bg/85 backdrop-blur"
              >
                {playing ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
              </button>
            )}
            {h.video && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleSound();
                }}
                aria-label={muted ? "Turn showreel sound on" : "Mute showreel"}
                aria-pressed={!muted}
                className={`absolute bottom-4 left-4 inline-flex h-11 items-center gap-2 rounded-full bg-bg/85 px-4 text-xs font-medium backdrop-blur transition ${muted ? "ring-2 ring-accent/50" : ""}`}
              >
                {muted ? <SoundOffIcon className="h-4 w-4" /> : <SoundOnIcon className="h-4 w-4" />}
                {muted ? "Tap for sound" : "Sound on"}
              </button>
            )}
          </div>
          <span aria-hidden className="floaty absolute -left-3 top-10 hidden rotate-[-10deg] rounded-2xl bg-[rgb(var(--butter))] px-4 py-2 font-display text-lg italic shadow-lg sm:block">
            hi, it&apos;s me ✿
          </span>
        </motion.div>

        {/* Stat tile */}
        {stat?.value && (
          <motion.div {...tile(0.24)} className="relative overflow-hidden rounded-[32px] bg-[rgb(var(--pista))] p-6 text-deep sm:p-8 lg:col-span-3">
            <p className="font-display text-5xl leading-none sm:text-6xl">
              <CountUp value={stat.value} />
            </p>
            <p className="mt-3 text-sm leading-snug">{stat.label}</p>
            <span aria-hidden className="spin-slow absolute -bottom-6 -right-6 text-7xl text-deep/15">✿</span>
          </motion.div>
        )}

        {/* Availability tile */}
        <motion.div {...tile(0.32)} className={`relative overflow-hidden rounded-[32px] bg-deep p-6 text-bg sm:p-8 ${stat?.value ? "lg:col-span-4" : "col-span-2 lg:col-span-7"}`}>
          <p className="inline-flex items-center gap-2 text-[0.7rem] font-medium uppercase tracking-[0.18em] text-[rgb(var(--pista))]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[rgb(var(--pista))] motion-reduce:hidden" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[rgb(var(--pista))]" />
            </span>
            Open for collabs
          </p>
          <p className="mt-3 font-display text-2xl leading-tight sm:text-3xl">{h.handle || "Say hello"}</p>
          {h.location && <p className="mt-1 text-sm text-bg/70">Based in {h.location}</p>}
          <span aria-hidden className="spin-slow absolute -right-5 -top-5 text-7xl text-[rgb(var(--berry)/0.35)]">❀</span>
        </motion.div>
      </div>
    </section>
  );
}
