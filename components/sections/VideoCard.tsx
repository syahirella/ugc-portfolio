"use client";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { tinaField } from "tinacms/dist/react";
import type { PortfolioItem } from "@/lib/types";
import SmartImage from "../ui/SmartImage";
import { PauseIcon, PlayIcon, SoundOffIcon, SoundOnIcon } from "../ui/Icons";

const PLAY_EVENT = "ugc:video-play";

export default function VideoCard({ item, priority = false }: { item: PortfolioItem; priority?: boolean }) {
  const id = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(true);
  const [canHover, setCanHover] = useState(false);
  const brand = item.brand?.trim() || "Spec work";

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    setCanHover(mq.matches);
    const onChange = () => setCanHover(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const play = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: id }));
    v.play().catch(() => {});
  }, [id]);

  const pause = useCallback(() => videoRef.current?.pause(), []);

  // Only one video plays at a time.
  useEffect(() => {
    const onOtherPlay = (e: Event) => {
      if ((e as CustomEvent).detail !== id) pause();
    };
    window.addEventListener(PLAY_EVENT, onOtherPlay);
    return () => window.removeEventListener(PLAY_EVENT, onOtherPlay);
  }, [id, pause]);

  // Pause when scrolled out of view.
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause();
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [pause]);

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted && v.paused) play();
  };

  return (
    <div
      ref={cardRef}
      className="group relative aspect-[9/16] overflow-hidden rounded-[22px] bg-surface"
      onMouseEnter={canHover ? play : undefined}
      onMouseLeave={canHover ? pause : undefined}
    >
      {item.video && (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src={item.poster ? item.video : `${item.video}#t=0.1`}
          muted
          loop
          playsInline
          preload={item.poster ? "none" : "metadata"}
          onPlaying={() => {
            setPlaying(true);
            setStarted(true);
          }}
          onPause={() => setPlaying(false)}
          data-tina-field={tinaField(item as never, "video")}
        />
      )}
      {item.poster && (
        <SmartImage
          src={item.poster}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1024px) 360px, (min-width: 768px) 33vw, 50vw"
          className={`object-cover transition-[opacity,transform] duration-700 ease-soft group-hover:scale-[1.03] ${
            started ? "opacity-0" : "opacity-100"
          }`}
        />
      )}

      {/* Readability shade behind the labels */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/55 to-transparent" />

      {/* Full-card play / pause button (tap on phones, click or hover on desktop) */}
      <button
        type="button"
        onClick={() => (videoRef.current?.paused ? play() : pause())}
        aria-label={`${playing ? "Pause" : "Play"} video: ${item.title || "Untitled"} for ${brand}`}
        className="absolute inset-0 z-10 rounded-[22px]"
      >
        <span
          className={`absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-bg/85 text-ink backdrop-blur transition-all duration-500 ease-soft ${
            playing ? "scale-75 opacity-0" : "scale-100 opacity-100"
          } ${canHover ? "group-hover:opacity-0" : ""}`}
          aria-hidden
        >
          {playing ? <PauseIcon className="h-5 w-5" /> : <PlayIcon className="ml-0.5 h-5 w-5" />}
        </span>
      </button>

      {/* Type tag */}
      {item.videoType && (
        <span
          className="pointer-events-none absolute left-3 top-3 z-20 max-w-[calc(100%-4.25rem)] truncate rounded-full bg-bg/85 px-3 py-1 text-[0.68rem] font-medium uppercase tracking-[0.12em] text-ink backdrop-blur"
          data-tina-field={tinaField(item as never, "videoType")}
        >
          {item.videoType}
        </span>
      )}

      {/* Sound toggle */}
      <button
        type="button"
        onClick={toggleSound}
        aria-label={muted ? `Turn sound on for ${item.title || "this video"}` : `Mute ${item.title || "this video"}`}
        aria-pressed={!muted}
        className="absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center rounded-full bg-bg/85 text-ink backdrop-blur transition hover:bg-bg"
      >
        {muted ? <SoundOffIcon className="h-4 w-4" /> : <SoundOnIcon className="h-4 w-4" />}
      </button>

      {/* Labels */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-4 text-white sm:p-5">
        <p className="text-[0.68rem] font-medium uppercase tracking-[0.16em] text-white/80" data-tina-field={tinaField(item as never, "brand")}>
          {brand}
        </p>
        <h3 className="mt-1 font-display text-xl leading-tight sm:text-2xl" data-tina-field={tinaField(item as never, "title")}>
          {item.title}
        </h3>
      </div>
    </div>
  );
}
