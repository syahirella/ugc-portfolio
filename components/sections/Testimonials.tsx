"use client";
import { tinaField } from "tinacms/dist/react";
import type { SiteContent, TestimonialItem } from "@/lib/types";
import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";

export default function Testimonials({ testimonials }: { testimonials: SiteContent["testimonials"] }) {
  const items = (testimonials?.items || []).filter(Boolean) as TestimonialItem[];
  if (!items.length) return null;
  return (
    <section aria-labelledby="testimonials-heading" className="section-y bg-surface">
      <div className="container-site">
        <SectionHeading
          id="testimonials-heading"
          index="05"
          label="Testimonials"
          heading={testimonials?.heading}
          headingField={testimonials ? tinaField(testimonials, "heading") : undefined}
        />
      </div>
      {/* Swipeable on phones, a grid on larger screens */}
      <ul className="no-scrollbar container-site flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:gap-7 md:overflow-visible">
        {items.map((t, i) => (
          <Reveal as="li" key={i} delay={i * 0.08} className="w-[84%] shrink-0 snap-center md:w-auto">
            <figure className="flex h-full flex-col rounded-[26px] bg-bg p-7 sm:p-8">
              <span aria-hidden className="font-display text-6xl leading-[0.6] text-accent">&ldquo;</span>
              <blockquote className="mt-4 flex-1 font-display text-[1.45rem] leading-snug sm:text-2xl" data-tina-field={tinaField(t as never, "quote")}>
                {t.quote}
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-3 border-t border-line pt-5">
                <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-accent/15 font-display text-lg text-accent">
                  {(t.name || "?").replace(/[^A-Za-z]/g, "").charAt(0) || "·"}
                </span>
                <span className="text-sm leading-tight">
                  <span className="block font-medium" data-tina-field={tinaField(t as never, "name")}>{t.name}</span>
                  <span className="text-muted">{[t.role, t.company].filter(Boolean).join(", ")}</span>
                </span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
