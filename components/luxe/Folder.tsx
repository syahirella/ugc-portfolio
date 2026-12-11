"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PortfolioItem, SiteContent } from "@/lib/types";
import { Caps, Lines, Rise, ease } from "./ui";

type Lenisish = { stop: () => void; start: () => void };
const lenis = () => (window as unknown as { __lenis?: Lenisish }).__lenis;

function File({ item, i, onOpen }: { item: PortfolioItem; i: number; onOpen: () => void }) {
  const v = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLButtonElement>(null);
  const [hover, setHover] = useState(false);
  const tilt = [-3, 2, -1.5, 3, -2.5, 1.5][i % 6];

  // phones: play the file that is centred in the strip
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) return;
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        const vid = v.current;
        if (!vid) return;
        if (e.intersectionRatio > 0.85) vid.play().catch(() => {});
        else vid.pause();
      },
      { threshold: [0, 0.85, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <motion.button
      ref={box}
      type="button"
      data-lx="Play"
      onClick={onOpen}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        setHover(true);
        v.current?.play().catch(() => {});
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        setHover(false);
        v.current?.pause();
      }}
      initial={{ y: 120, rotate: 0 }}
      whileInView={{ y: 0, rotate: tilt }}
      viewport={{ once: true, margin: "-120px" }}
      transition={{ duration: 1.3, delay: 0.12 * i, ease }}
      whileHover={{ y: -34, rotate: 0, transition: { duration: 0.5, ease } }}
      className="relative aspect-[9/16] w-[62vw] max-w-[230px] shrink-0 snap-center lg:w-full lg:max-w-none overflow-hidden rounded-[14px] bg-lx-linen text-left shadow-[0_24px_50px_-24px_rgba(60,35,30,0.55)] outline-none ring-lx-espresso focus-visible:ring-2 sm:w-[200px]"
      aria-label={`Play “${item.title}”${item.brand ? ` for ${item.brand}` : ""}`}
    >
      {item.poster && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      )}
      {item.video && <video ref={v} src={item.video} muted loop playsInline preload="none" poster={item.poster || undefined} className="absolute inset-0 h-full w-full object-cover" />}
      <span className="absolute inset-0 bg-gradient-to-b from-lx-espresso/55 via-transparent to-transparent" />
      <span className="absolute left-3 top-3 rounded-full bg-lx-ivory/90 px-3 py-1 font-lxsans text-[0.55rem] uppercase tracking-[0.25em] text-lx-espresso backdrop-blur">
        {item.brand || item.videoType}
      </span>
      <span className={`absolute inset-x-3 top-11 font-lxserif text-[1.15rem] italic leading-tight text-lx-ivory transition-all duration-500 ${hover ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0 sm:opacity-0"}`}>{item.title}</span>
    </motion.button>
  );
}

function Lightbox({ items, index, onClose, onGo }: { items: PortfolioItem[]; index: number; onClose: () => void; onGo: (n: number) => void }) {
  const it = items[index];
  useEffect(() => {
    lenis()?.stop();
    document.documentElement.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onGo(1);
      if (e.key === "ArrowLeft") onGo(-1);
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      document.documentElement.style.overflow = "";
      lenis()?.start();
    };
  }, [onClose, onGo]);
  return (
    <motion.div
      role="dialog"
      aria-modal
      aria-label={it.title || "Video"}
      data-lenis-prevent
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      onClick={onClose}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-lx-espresso/90 p-5 backdrop-blur-md"
    >
      <motion.div
        key={index}
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease }}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-full w-full max-w-[900px] flex-col items-center gap-6 md:flex-row md:items-end md:gap-12"
      >
        <video src={it.video || undefined} poster={it.poster || undefined} autoPlay controls playsInline className="aspect-[9/16] max-h-[72vh] w-auto rounded-[14px] bg-black shadow-2xl md:max-h-[84vh]" />
        <div className="text-center text-lx-ivory md:pb-6 md:text-left">
          <Caps className="text-lx-rose">
            {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")} · {it.videoType}
          </Caps>
          <p className="mt-3 font-lxscript text-4xl text-lx-ivory/90">{it.brand}</p>
          <p className="mt-2 max-w-xs font-lxserif text-2xl font-light leading-snug">{it.title}</p>
          <div className="mt-6 flex justify-center gap-3 md:justify-start">
            {[
              [-1, "Previous", "←"],
              [1, "Next", "→"],
            ].map(([d, l, s]) => (
              <button key={l as string} type="button" aria-label={l as string} onClick={() => onGo(d as number)} className="grid h-11 w-11 place-items-center rounded-full border border-lx-ivory/40 text-lg transition-colors hover:bg-lx-ivory hover:text-lx-espresso">
                {s}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-5 top-5 font-lxsans text-[0.65rem] uppercase tracking-[0.35em] text-lx-ivory/80 hover:text-lx-ivory">
        Close ✕
      </button>
    </motion.div>
  );
}

/** The portfolio: video "files" rise out of a manila folder. */
export default function Folder({ portfolio, niches }: { portfolio: SiteContent["portfolio"]; niches: string[] }) {
  const items = (portfolio?.items || []).filter((i) => i && i.show !== false && (i.video || i.poster)) as PortfolioItem[];
  const [open, setOpen] = useState<number | null>(null);
  const go = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length)), [items.length]);
  const close = useCallback(() => setOpen(null), []);
  const heading = portfolio?.heading || "The Creative Edit";
  const parts = heading.trim().split(" ");
  const last = parts.length > 1 ? parts.pop()! : "";

  return (
    <section id="work" className="relative bg-lx-ivory py-28 sm:py-36">
      <div className="mx-auto max-w-[1320px] px-6 sm:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <Rise>
            <Caps className="text-lx-mocha">Portfolio</Caps>
          </Rise>
          <h2 className="mt-5 font-lxserif text-[clamp(3rem,8vw,6.2rem)] font-light leading-[0.95] text-lx-espresso">
            <Lines text={parts.join(" ")} />{" "}
            {last && (
              <span className="font-lxscript text-lx-mauve">
                <Lines text={last} delay={0.2} />
              </span>
            )}
          </h2>
          {portfolio?.intro && (
            <Rise delay={0.2}>
              <p className="mx-auto mt-6 max-w-xl font-lxserif text-xl font-light italic leading-relaxed text-lx-espresso/75">{portfolio.intro}</p>
            </Rise>
          )}
        </div>

        {/* folder */}
        <Rise className="relative mx-auto mt-20 max-w-[1240px]" y={60}>
          <div aria-hidden className="absolute inset-x-0 bottom-0 top-[70px] rounded-[22px] bg-[linear-gradient(170deg,#d8c09f,#ccb08b)] shadow-[0_40px_80px_-40px_rgba(70,45,25,0.5)]">
            <span className="absolute -top-[30px] left-[5%] flex h-[34px] items-center rounded-t-[14px] bg-[#d8c09f] px-6 font-lxsans text-[0.58rem] uppercase tracking-[0.35em] text-lx-espresso/70">
              Brand work · {new Date().getFullYear()}
            </span>
          </div>

          <div className="lx-noscroll relative z-[1] flex snap-x snap-mandatory gap-5 overflow-x-auto px-[8vw] pb-[90px] pt-[46px] sm:gap-6 sm:px-[5%] sm:pb-[100px] lg:grid lg:grid-cols-6 lg:overflow-visible">
            {items.map((it, i) => (
              <File key={i} item={it} i={i} onOpen={() => setOpen(i)} />
            ))}
          </div>

          {/* front pocket */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[180px] rounded-b-[22px] rounded-t-[10px] bg-[linear-gradient(175deg,#ebdcc5,#e2cdb0)] shadow-[0_-14px_30px_-18px_rgba(70,45,25,0.45),inset_0_1px_0_rgba(255,255,255,0.7)] [mask-image:radial-gradient(circle_at_50%_0,transparent_34px,#000_35px)] sm:h-[190px]">
            <div className="flex h-full flex-col justify-end gap-4 px-7 pb-7 sm:flex-row sm:items-end sm:justify-between sm:px-12 sm:pb-8">
              <div>
                <p className="font-lxserif text-[clamp(2.2rem,5vw,3.6rem)] font-light leading-none text-lx-espresso">
                  UGC <span className="font-lxscript text-lx-mauve">Portfolio</span>
                </p>
                <Caps className="mt-3 text-lx-espresso/60">Tap a file to play ▸</Caps>
              </div>
              <ul className="hidden grid-cols-2 gap-x-10 gap-y-2 sm:grid">
                {niches.slice(0, 4).map((n) => (
                  <li key={n} className="font-lxserif text-xl italic text-lx-espresso/80">
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Rise>
      </div>

      <AnimatePresence>{open !== null && items[open] && <Lightbox items={items} index={open} onClose={close} onGo={go} />}</AnimatePresence>
    </section>
  );
}
