"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { goTo } from "../luxe/Smooth";
import { gust } from "./Petals";
import { ease, easeInOut } from "./motion";

const LINKS = [
  ["work", "The Creative Edit"],
  ["about", "The Girl Behind It All"],
  ["menu", "Collaboration Menu"],
  ["contact", "Let's Create"],
] as const;

export default function Nav({ name }: { name: string }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState({ n: "01", t: "The Sakura Edit" });
  const { scrollYProgress } = useScroll();
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 60);
    on();
    window.addEventListener("scroll", on, { passive: true });
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setHere({ n: (e.target as HTMLElement).dataset.folio || "", t: (e.target as HTMLElement).dataset.title || "" })),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll("[data-folio]").forEach((el) => io.observe(el));
    return () => {
      window.removeEventListener("scroll", on);
      io.disconnect();
    };
  }, []);

  const jump = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    gust();
    setTimeout(() => goTo(id), open ? 450 : 0);
  };

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-[60] transition-all duration-700 ${solid ? "bg-sk-ivory/75 py-2.5 shadow-[0_1px_0_rgba(80,56,45,0.07)] backdrop-blur-xl" : "py-5"}`}>
        <nav className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-10">
          <a href="#top" onClick={jump("top")} className="font-sksign text-[2.3rem] leading-none text-sk-cherry" aria-label={`${name} — back to top`}>
            {name}
          </a>
          <p className="hidden font-sksans text-[0.58rem] uppercase tracking-[0.42em] text-sk-choco/60 2xl:block">The Sakura Edit · Vol. 01 · Singapore</p>
          <div className="flex items-center gap-7">
            <ul className="hidden items-center gap-5 lg:flex xl:gap-7">
              {LINKS.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} onClick={jump(id)} className="sk-link whitespace-nowrap font-sksans text-[0.62rem] uppercase tracking-[0.24em] text-sk-choco/85">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href="#menu"
              onClick={jump("menu")}
              data-sk="Open"
              className="hidden whitespace-nowrap rounded-full bg-sk-cherry px-5 py-2.5 font-sksans text-[0.6rem] uppercase tracking-[0.28em] text-sk-ivory shadow-[0_10px_24px_-12px_rgba(114,47,55,0.8)] transition-colors hover:bg-sk-rose sm:inline-block"
            >
              Book a collab
            </a>
            <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="flex h-10 w-10 flex-col items-center justify-center gap-[5px] rounded-full border border-sk-choco/20 lg:hidden">
              <span className="h-px w-4 bg-sk-choco" />
              <span className="h-px w-4 bg-sk-choco" />
            </button>
          </div>
        </nav>
      </header>

      {/* right-edge progress: folio number + hairline */}
      <div aria-hidden className="pointer-events-none fixed right-5 top-1/2 z-[55] hidden -translate-y-1/2 flex-col items-center gap-4 xl:flex">
        <AnimatePresence mode="wait">
          <motion.span key={here.n} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4 }} className="font-skdisplay text-sm italic text-sk-rose">
            {here.n}
          </motion.span>
        </AnimatePresence>
        <span className="relative h-40 w-px bg-sk-choco/12">
          <motion.span style={{ scaleY: p }} className="absolute inset-0 origin-top bg-sk-rose" />
        </span>
        <span className="font-sksans text-[0.5rem] uppercase tracking-[0.35em] text-sk-choco/50 [writing-mode:vertical-rl]">{here.t}</span>
      </div>
      <motion.span aria-hidden style={{ scaleX: p }} className="pointer-events-none fixed inset-x-0 top-0 z-[61] h-[2px] origin-left bg-sk-rose/70 xl:hidden" />

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[70] flex flex-col bg-sk-cherry px-7 pb-10 pt-6 text-sk-ivory"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.75, ease: easeInOut }}
            role="dialog"
            aria-modal
            aria-label="Menu"
          >
            <div className="flex items-center justify-between">
              <span className="font-sksign text-[2.3rem] leading-none">{name}</span>
              <button type="button" onClick={() => setOpen(false)} className="font-sksans text-[0.62rem] uppercase tracking-[0.3em]">
                Close ✕
              </button>
            </div>
            <ul className="mt-14 space-y-5">
              {[["top", "Home"], ...LINKS].map(([id, label], i) => (
                <motion.li key={id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.07, duration: 0.8, ease }}>
                  <a href={`#${id}`} onClick={jump(id)} className="flex items-baseline gap-4">
                    <span className="font-skdisplay text-sm italic text-sk-sakura/70">0{i + 1}</span>
                    <span className="font-skdisplay text-[2.3rem] leading-none">{label}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
            <a href="#menu" onClick={jump("menu")} className="mb-20 mt-auto rounded-full bg-sk-ivory py-4 text-center font-sksans text-[0.66rem] uppercase tracking-[0.3em] text-sk-cherry">
              Book a collaboration
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
