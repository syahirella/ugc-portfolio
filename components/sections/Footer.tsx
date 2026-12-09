"use client";
import type { SiteContent } from "@/lib/types";

export default function Footer({ site }: { site: SiteContent }) {
  const name = site.hero?.name || "Your Name";
  const c = site.contact;
  const links = [
    c?.email && { href: `mailto:${c.email}`, label: "Email" },
    c?.instagram && { href: c.instagram, label: "Instagram" },
    c?.tiktok && { href: c.tiktok, label: "TikTok" },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <footer className="bg-deep text-bg">
      <div className="container-site pb-10 pt-16">
        <p className="font-display text-[clamp(3rem,13vw,10rem)] leading-[0.9] tracking-tight text-soft" aria-hidden>
          {name}
        </p>
        <div className="mt-10 flex flex-col gap-6 text-sm text-bg/65 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {site.footer?.tagline && <p>{site.footer.tagline}</p>}
            <p className="mt-1">
              © {new Date().getFullYear()} {name}. All rights reserved.
            </p>
          </div>
          <ul className="flex flex-wrap gap-6">
            {links.map((l) => (
              <li key={l.label}>
                <a href={l.href} className="transition-colors hover:text-bg" {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <a href="#main" className="transition-colors hover:text-bg">Back to top ↑</a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
