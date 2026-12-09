/** A soft wavy edge between two coloured sections. */
export default function Wave({ fill, flip, className }: { fill: string; flip?: boolean; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1440 80" preserveAspectRatio="none" className={`block h-10 w-full sm:h-16 ${flip ? "rotate-180" : ""} ${className || ""}`}>
      <path d="M0,40 C180,90 360,-10 540,30 C720,70 900,90 1080,40 C1260,-10 1350,20 1440,40 L1440,80 L0,80 Z" style={{ fill }} />
    </svg>
  );
}
