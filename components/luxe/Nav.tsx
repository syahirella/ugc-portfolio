"use client";
import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { goTo } from "./Smooth";

const links = [
  ["work", "Work"],
  ["about", "About"],
  ["services", "Services"],
  ["contact", "Contact"],
] as const;

export default function Nav({ name }: { name: string }) {
  const [solid, setSolid] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const click = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    goTo(id);
  };
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-700 ${solid ? "bg-lx-ivory/80 py-3 shadow-[0_1px_0_rgba(45,35,32,0.06)] backdrop-blur-xl" : "py-6"}`}>
      <motion.span aria-hidden style={{ scaleX: progress }} className="absolute inset-x-0 top-0 h-[2px] origin-left bg-lx-mauve/70" />
      <nav className="mx-auto flex max-w-[1320px] items-center justify-between px-6 sm:px-10">
        <a href="#top" onClick={click("top")} className="font-lxscript text-[2rem] leading-none text-lx-espresso">
          {name}
        </a>
        <ul className="hidden items-center gap-10 md:flex">
          {links.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} onClick={click(id)} className="group relative font-lxsans text-[0.68rem] uppercase tracking-[0.32em] text-lx-espresso/80">
                {label}
                <span className="absolute -bottom-1.5 left-0 h-px w-full origin-right scale-x-0 bg-lx-espresso transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#contact"
          onClick={click("contact")}
          className="rounded-full border border-lx-espresso/80 px-5 py-2.5 font-lxsans text-[0.62rem] uppercase tracking-[0.3em] text-lx-espresso transition-colors duration-500 hover:bg-lx-espresso hover:text-lx-ivory"
        >
          Enquire
        </a>
      </nav>
    </header>
  );
}
