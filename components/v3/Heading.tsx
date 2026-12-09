"use client";
import { motion } from "framer-motion";

/** Section title whose words float up one by one, with a little flower label. */
export default function Heading({ id, label, text, className, light }: { id?: string; label: string; text?: string | null; className?: string; light?: boolean }) {
  const words = (text || "").split(" ");
  return (
    <div className={className}>
      <p className={`mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[0.7rem] font-medium uppercase tracking-[0.18em] ${light ? "bg-bg/15 text-bg" : "bg-[rgb(var(--pista))] text-deep"}`}>
        <span aria-hidden>✿</span> {label}
      </p>
      {text && (
        <h2 id={id} className="font-display text-[2.7rem] leading-[1] sm:text-6xl lg:text-7xl" aria-label={text}>
          {words.map((w, i) => (
            <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-top">
              <motion.span
                className="inline-block"
                initial={{ y: "110%", rotate: 4 }}
                whileInView={{ y: 0, rotate: 0 }}
                viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                transition={{ duration: 0.9, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              >
                {w}
                {i < words.length - 1 ? " " : ""}
              </motion.span>
            </span>
          ))}
        </h2>
      )}
    </div>
  );
}
