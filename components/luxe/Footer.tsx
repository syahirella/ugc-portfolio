"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { SiteContent } from "@/lib/types";
import { goTo } from "./Smooth";
import { Caps } from "./ui";

export default function Footer({ site }: { site: SiteContent }) {
  const name = site.hero?.name || "";
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["40%", "0%"]);
  const o = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return (
    <footer ref={ref} className="relative overflow-hidden bg-lx-espresso pb-8 pt-10 text-lx-ivory">
      <div className="mx-auto max-w-[1320px] px-6 sm:px-10">
        <div className="flex flex-col items-center justify-between gap-6 border-t border-lx-ivory/15 pt-10 sm:flex-row">
          <p className="font-lxserif text-xl italic text-lx-ivory/75">{site.footer?.tagline}</p>
          <button type="button" onClick={() => goTo("top")} className="font-lxsans text-[0.64rem] uppercase tracking-[0.32em] text-lx-ivory/70 transition-colors hover:text-lx-ivory">
            Back to top ↑
          </button>
        </div>
        <motion.p style={{ y, opacity: o }} aria-hidden className="mt-6 select-none text-center font-lxscript text-[clamp(5rem,22vw,20rem)] leading-[1.1] text-lx-ivory/[0.09]">
          {name}
        </motion.p>
        <Caps className="text-center text-lx-ivory/40">
          © {new Date().getFullYear()} {name} · {site.hero?.location || ""}
        </Caps>
      </div>
    </footer>
  );
}
