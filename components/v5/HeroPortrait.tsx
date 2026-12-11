"use client";
import { useState } from "react";
import LookPortrait from "./LookPortrait";

// Her cut-out sits in the bottom corner of the name tile and watches the cursor.
export default function HeroPortrait({ name }: { name?: string | null }) {
  const [ready, setReady] = useState(false);
  return (
    <div className="relative z-[1] mx-auto -mt-2 aspect-square w-[min(100%,420px)] sm:w-[min(80%,460px)] md:absolute md:bottom-0 md:right-[-2%] md:m-0 md:h-[74%] md:w-auto">
      <LookPortrait
        alt={`${name || "Me"} smiling, her eyes following your cursor`}
        mirror
        faceY={0.3}
        onReady={() => setReady(true)}
        className="absolute inset-0"
      />
      <span
        aria-hidden
        className={`floaty absolute right-[4%] top-[16%] rotate-[8deg] rounded-2xl bg-[rgb(var(--butter))] px-3 py-1.5 font-display text-sm italic shadow-lg transition-opacity duration-700 sm:text-base ${ready ? "opacity-100" : "opacity-0"}`}
      >
        made you look ♡
      </span>
    </div>
  );
}
