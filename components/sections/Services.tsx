"use client";
import { tinaField } from "tinacms/dist/react";
import type { PackageItem, SiteContent } from "@/lib/types";
import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";
import { ArrowIcon, CheckIcon } from "../ui/Icons";

export default function Services({ services }: { services: SiteContent["services"] }) {
  const s = services || {};
  const packages = (s.packages || []).filter(Boolean) as PackageItem[];

  return (
    <section id="services" aria-labelledby="services-heading" className="section-y border-t border-line">
      <div className="container-site">
        <SectionHeading
          id="services-heading"
          index="04"
          label="Services"
          heading={s.heading}
          intro={s.intro}
          headingField={services ? tinaField(services, "heading") : undefined}
          introField={services ? tinaField(services, "intro") : undefined}
        />

        <ul className="grid gap-5 md:grid-cols-3 lg:gap-7">
          {packages.map((p, i) => {
            const featured = !!p.featured;
            return (
              <Reveal as="li" key={i} delay={i * 0.08} className="h-full">
                <article
                  className={`relative flex h-full flex-col rounded-[26px] p-7 transition-transform duration-500 ease-soft hover:-translate-y-1 sm:p-8 ${
                    featured ? "bg-ink text-bg" : "border border-line bg-bg"
                  }`}
                >
                  {featured && (
                    <span className="absolute -top-3 right-6 rounded-full bg-accent px-3 py-1 text-[0.66rem] font-medium uppercase tracking-[0.14em] text-white">
                      Most popular
                    </span>
                  )}
                  <h3 className="font-display text-3xl" data-tina-field={tinaField(p as never, "name")}>{p.name}</h3>
                  <p className="mt-6 flex items-baseline gap-2">
                    {s.showRates !== false ? (
                      <>
                        <span className="font-display text-5xl leading-none md:text-4xl lg:text-5xl" data-tina-field={tinaField(p as never, "price")}>{p.price}</span>
                        {p.priceNote && (
                          <span className={`text-sm ${featured ? "text-bg/65" : "text-muted"}`}>{p.priceNote}</span>
                        )}
                      </>
                    ) : (
                      <span className="font-display text-3xl italic leading-none" data-tina-field={tinaField(services!, "hiddenRatesLabel")}>
                        {s.hiddenRatesLabel || "Enquire for rates"}
                      </span>
                    )}
                  </p>
                  {p.description && (
                    <p className={`mt-5 leading-relaxed ${featured ? "text-bg/75" : "text-muted"}`} data-tina-field={tinaField(p as never, "description")}>
                      {p.description}
                    </p>
                  )}
                  <ul className={`mt-6 space-y-3 border-t pt-6 text-[0.95rem] ${featured ? "border-bg/20" : "border-line"}`} data-tina-field={tinaField(p as never, "features")}>
                    {(p.features || []).filter(Boolean).map((f, j) => (
                      <li key={j} className="flex gap-3">
                        <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-8">
                  <a
                    href="#contact"
                    className={`group flex min-h-[48px] items-center justify-between rounded-full px-6 text-sm font-medium transition-colors duration-300 ${
                      featured ? "bg-bg text-ink hover:bg-accent hover:text-white" : "border border-line hover:border-ink"
                    }`}
                  >
                    <span>
                      Enquire<span className="sr-only"> about {p.name}</span>
                    </span>
                    <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </a>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </ul>
        {s.addOns && (
          <Reveal>
            <p className="mt-10 text-center text-sm text-muted" data-tina-field={tinaField(services!, "addOns")}>{s.addOns}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
