"use client";
import { tinaField } from "tinacms/dist/react";
import type { SiteContent } from "@/lib/types";
import Reveal from "../ui/Reveal";
import SmartImage from "../ui/SmartImage";

export default function About({ about }: { about: SiteContent["about"] }) {
  const a = about || {};
  const paragraphs = (a.bio || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const facts = (a.facts || []).filter(Boolean);

  return (
    <section id="about" aria-labelledby="about-heading" className="section-y container-site">
      <div className="grid gap-12 md:grid-cols-12 md:gap-10 lg:gap-16">
        <Reveal className="md:col-span-5">
          <div className="relative mx-auto max-w-[420px]">
            <div
              className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[28px] bg-surface"
              data-tina-field={tinaField(a, "photo")}
            >
              {a.photo && (
                <SmartImage
                  src={a.photo}
                  alt={a.photoAlt || ""}
                  fill
                  sizes="(min-width: 768px) 420px, 90vw"
                  className="object-cover"
                />
              )}
            </div>
            <span aria-hidden className="absolute -bottom-5 -right-2 font-display text-7xl italic text-accent sm:-right-6">
              hi.
            </span>
          </div>
        </Reveal>

        <div className="md:col-span-7 md:pt-8">
          <Reveal>
            <p className="eyebrow mb-4 flex items-center gap-3">
              <span className="text-accent">03</span>
              <span className="h-px w-8 bg-line" aria-hidden />
              About
            </p>
            <h2 id="about-heading" className="font-display text-[2.6rem] leading-[1.02] sm:text-6xl" data-tina-field={tinaField(a, "heading")}>
              {a.heading}
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mt-7 max-w-xl space-y-5 text-[1.06rem] leading-relaxed text-ink/80" data-tina-field={tinaField(a, "bio")}>
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </Reveal>
          {facts.length > 0 && (
            <Reveal delay={0.18}>
              <dl className="mt-10 grid max-w-xl grid-cols-1 border-t border-line sm:grid-cols-2">
                {facts.map((f, i) => (
                  <div key={i} className="border-b border-line py-4 sm:odd:pr-6" data-tina-field={tinaField(f as never, "value")}>
                    <dt className="eyebrow mb-1">{f?.label}</dt>
                    <dd className="text-[0.98rem]">{f?.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
