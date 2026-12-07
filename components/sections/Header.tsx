"use client";
import { useEffect, useState } from "react";
import type { SiteContent } from "@/lib/types";

export default function Header({ site }: { site: SiteContent }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    site.portfolio?.enabled !== false && { href: "#work", label: "Work" },
    site.about?.enabled !== false && { href: "#about", label: "About" },
    site.services?.enabled !== false && { href: "#services", label: "Services" },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-soft ${
        scrolled ? "border-b border-line bg-bg/80 backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <nav aria-label="Main" className="container-site flex h-16 items-center justify-between gap-6">
        <a href="#main" className="font-display text-2xl leading-none">
          {site.hero?.name || "Your Name"}
        </a>
        <div className="flex items-center gap-1 sm:gap-6">
          <ul className="hidden items-center gap-7 text-sm md:flex">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="relative text-muted transition-colors hover:text-ink">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          {site.contact?.enabled !== false && (
            <a href="#contact" className="btn-primary min-h-[40px] px-5 text-sm">
              {site.hero?.ctaLabel || "Work with me"}
            </a>
          )}
        </div>
      </nav>
    </header>
  );
}
