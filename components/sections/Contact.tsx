"use client";
import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/lib/types";
import Reveal from "../ui/Reveal";
import { ArrowUpRightIcon, InstagramIcon, LinkIcon, MailIcon, TikTokIcon } from "../ui/Icons";

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "w-full rounded-2xl border border-line bg-bg px-4 py-3.5 text-base text-ink placeholder:text-ink/40 transition-colors focus:border-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-accent";

export default function Contact({ contact }: { contact: SiteContent["contact"] }) {
  const c = contact || {};
  const [status, setStatus] = useState<Status>("idle");
  // When a visitor taps "Book …" on a package, start their message for them.
  const message = useRef<HTMLTextAreaElement>(null);
  const autoText = useRef("");
  useEffect(() => {
    const onPick = (e: Event) => {
      const { name, price } = (e as CustomEvent<{ name?: string; price?: string }>).detail || {};
      const box = message.current;
      if (!box || !name) return;
      if (box.value.trim() && box.value !== autoText.current) return; // never overwrite their own words
      const text = `Hi! I'd love to book ${name}${price ? ` (${price})` : ""}.\n\nA little about my brand and the project:\n`;
      box.value = text;
      autoText.current = text;
      setTimeout(() => {
        box.focus({ preventScroll: true });
        box.setSelectionRange(text.length, text.length);
      }, 900);
    };
    window.addEventListener("ugc:package", onPick);
    return () => window.removeEventListener("ugc:package", onPick);
  }, []);

  const socials = [
    c.instagram && { href: c.instagram, label: "Instagram", Icon: InstagramIcon, field: "instagram" },
    c.tiktok && { href: c.tiktok, label: "TikTok", Icon: TikTokIcon, field: "tiktok" },
    ...(c.otherLinks || []).filter((l) => l?.url).map((l) => ({ href: l!.url!, label: l!.label || "Link", Icon: LinkIcon, field: "" })),
  ].filter(Boolean) as { href: string; label: string; Icon: typeof LinkIcon; field: string }[];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("_gotcha")) return; // spam bot

    // No Formspree ID yet? Fall back to opening the visitor's email app, so no enquiry is lost.
    if (!c.formspreeId?.trim()) {
      const body = `Name: ${data.get("name")}\nBrand: ${data.get("brand")}\nEmail: ${data.get("email")}\nBudget: ${data.get("budget")}\n\n${data.get("message")}`;
      window.location.href = `mailto:${c.email || ""}?subject=${encodeURIComponent(`Collaboration enquiry — ${data.get("brand") || data.get("name")}`)}&body=${encodeURIComponent(body)}`;
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(`https://formspree.io/f/${c.formspreeId.trim()}`, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-heading" className="section-y container-site">
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <Reveal>
            <p className="eyebrow mb-4 flex items-center gap-3">
              <span className="text-accent">06</span>
              <span className="h-px w-8 bg-line" aria-hidden />
              Contact
            </p>
            <h2 id="contact-heading" className="font-display text-[2.9rem] leading-[0.98] sm:text-7xl">
              {c.heading}
            </h2>
            {c.intro && (
              <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
                {c.intro}
              </p>
            )}
          </Reveal>

          <Reveal delay={0.1}>
            {c.email && (
              <a
                href={`mailto:${c.email}`}
                className="group mt-10 inline-flex min-h-[56px] items-center gap-3 rounded-full bg-accent px-7 text-base font-medium text-white transition-all duration-300 ease-soft hover:bg-deep"
              >
                <MailIcon className="h-5 w-5" />
                {c.email}
              </a>
            )}
            {socials.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-3">
                {socials.map(({ href, label, Icon, field: f }) => (
                  <li key={href}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line px-4 text-sm transition-colors hover:border-ink"
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                      <ArrowUpRightIcon className="h-3.5 w-3.5 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
        </div>

        {c.showForm !== false && (
          <Reveal delay={0.15} className="lg:col-span-6">
            {status === "sent" ? (
              <div role="status" className="flex h-full min-h-[320px] flex-col justify-center rounded-[26px] bg-soft/60 p-8">
                <p className="font-display text-4xl leading-tight">Thank you.</p>
                <p className="mt-3 text-muted">{c.formSuccessMessage}</p>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="grid gap-4 rounded-[26px] bg-soft/60 p-6 sm:grid-cols-2 sm:p-8" noValidate={false}>
                <p className="eyebrow sm:col-span-2">Send an enquiry</p>
                <label className="grid gap-2 text-sm">
                  Your name
                  <input name="name" required autoComplete="name" className={field} />
                </label>
                <label className="grid gap-2 text-sm">
                  Email
                  <input name="email" type="email" required autoComplete="email" className={field} />
                </label>
                <label className="grid gap-2 text-sm">
                  Brand / company
                  <input name="brand" autoComplete="organization" className={field} />
                </label>
                <label className="grid gap-2 text-sm">
                  Budget
                  <select name="budget" className={field} defaultValue="">
                    <option value="" disabled>Choose a range</option>
                    <option>Under $500</option>
                    <option>$500 – $1,500</option>
                    <option>$1,500 – $5,000</option>
                    <option>$5,000+</option>
                    <option>Not sure yet</option>
                  </select>
                </label>
                <label className="grid gap-2 text-sm sm:col-span-2">
                  Tell me about the project
                  <textarea ref={message} name="message" required rows={5} className={`${field} resize-y`} />
                </label>
                {/* Hidden spam trap */}
                <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                  <button type="submit" disabled={status === "sending"} className="btn-primary disabled:opacity-60">
                    {status === "sending" ? "Sending…" : "Send enquiry"}
                  </button>
                  <p role="status" aria-live="polite" className="text-sm text-accent">
                    {status === "error" && `Something went wrong — please email me directly${c.email ? ` at ${c.email}` : ""}.`}
                  </p>
                </div>
              </form>
            )}
          </Reveal>
        )}
      </div>
    </section>
  );
}
