"use client";

/** A circular "sticker" with text running around it, slowly spinning. */
export default function SpinBadge({ text, className }: { text: string; className?: string }) {
  const id = "badge-circle";
  return (
    <div aria-hidden className={`grid h-28 w-28 place-items-center rounded-full bg-soft text-ink shadow-[0_14px_30px_-14px_rgb(var(--ink)/0.45)] sm:h-32 sm:w-32 ${className || ""}`}>
      <svg viewBox="0 0 100 100" className="spin-slow absolute h-full w-full">
        <defs>
          <path id={id} d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
        </defs>
        <text className="fill-current text-[9.2px] uppercase tracking-[0.22em]">
          <textPath href={`#${id}`}>{text}</textPath>
        </text>
      </svg>
      <span className="font-display text-3xl italic text-accent">✦</span>
    </div>
  );
}
