"use client";

/** Two crossing scrolling ribbons of words, like magazine tape. */
export default function Ribbon({ words }: { words: string[] }) {
  const list = words.length ? words : ["UGC", "Lifestyle", "Beauty", "Fashion", "Travel"];
  const row = (tone: string, reverse?: boolean) => (
    <div className={`marquee overflow-hidden py-3 sm:py-4 ${tone}`}>
      <ul className={`marquee-track flex w-max ${reverse ? "[animation-direction:reverse]" : ""}`} aria-hidden>
        {Array.from({ length: 4 }, () => list).flat().map((w, i) => (
          <li key={i} className="flex items-center gap-6 whitespace-nowrap px-6 font-display text-2xl italic sm:text-4xl">
            {w}
            <span className="text-base not-italic opacity-70 sm:text-xl">✦</span>
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="relative -mb-8 h-[120px] sm:h-[170px]" role="presentation">
      <div className="absolute inset-x-[-5%] top-1/2 -translate-y-1/2 rotate-[3deg] opacity-90">{row("bg-deep text-soft", true)}</div>
      <div className="absolute inset-x-[-5%] top-1/2 -translate-y-1/2 -rotate-[2.5deg] shadow-[0_20px_40px_-20px_rgb(var(--ink)/0.35)]">{row("bg-accent text-white")}</div>
    </div>
  );
}
