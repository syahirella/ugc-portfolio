"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { SiteContent } from "@/lib/types";
import { InstagramIcon, LinkIcon, MailIcon, TikTokIcon } from "../ui/Icons";
import { Caps, Lines, Rise, Spark, ease } from "./ui";

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "peer w-full border-0 border-b border-lx-ivory/25 bg-transparent px-0 pb-3 pt-6 font-lxserif text-xl text-lx-ivory placeholder-transparent outline-none transition-colors focus:border-lx-rose";
const lab =
  "pointer-events-none absolute left-0 top-6 font-lxsans text-[0.64rem] uppercase tracking-[0.3em] text-lx-ivory/55 transition-all duration-300 peer-focus:top-0 peer-focus:text-lx-rose peer-[:not(:placeholder-shown)]:top-0";

export default function Contact({ contact }: { contact: SiteContent["contact"] }) {
  const c = contact || {};
  const [status, setStatus] = useState<Status>("idle");
  const message = useRef<HTMLTextAreaElement>(null);
  const autoText = useRef("");

  // a package's "Reserve" button starts the message for them
  useEffect(() => {
    const onPick = (e: Event) => {
      const { name, price } = (e as CustomEvent<{ name?: string; price?: string }>).detail || {};
      const box = message.current;
      if (!box || !name) return;
      if (box.value.trim() && box.value !== autoText.current) return;
      const text = `Hi! I'd love to book ${name}${price ? ` (${price})` : ""}.\n\nA little about my brand and the project:\n`;
      box.value = text;
      autoText.current = text;
      setTimeout(() => {
        box.focus({ preventScroll: true });
        box.setSelectionRange(text.length, text.length);
      }, 1500);
    };
    window.addEventListener("ugc:package", onPick);
    return () => window.removeEventListener("ugc:package", onPick);
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("_gotcha")) return;
    if (!c.formspreeId?.trim()) {
      const body = `Name: ${data.get("name")}\nBrand: ${data.get("brand")}\nEmail: ${data.get("email")}\nBudget: ${data.get("budget")}\n\n${data.get("message")}`;
      window.location.href = `mailto:${c.email || ""}?subject=${encodeURIComponent(`Collaboration enquiry — ${data.get("brand") || data.get("name")}`)}&body=${encodeURIComponent(body)}`;
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(`https://formspree.io/f/${c.formspreeId.trim()}`, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  const socials = [
    c.instagram && { href: c.instagram, label: "Instagram", Icon: InstagramIcon },
    c.tiktok && { href: c.tiktok, label: "TikTok", Icon: TikTokIcon },
    ...(c.otherLinks || []).filter((l) => l?.url).map((l) => ({ href: l!.url!, label: l!.label || "Link", Icon: LinkIcon })),
  ].filter(Boolean) as { href: string; label: string; Icon: typeof LinkIcon }[];
  const handle = (u: string) => "@" + u.replace(/\/$/, "").split("/").pop()!.replace(/^@/, "");

  return (
    <section id="contact" className="relative overflow-hidden bg-lx-espresso py-28 text-lx-ivory sm:py-36">
      <div aria-hidden className="absolute -left-40 top-0 h-[520px] w-[520px] rounded-full bg-lx-mauve/25 blur-[120px]" />
      <div className="relative mx-auto grid max-w-[1240px] gap-16 px-6 sm:px-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Rise>
            <Caps className="text-lx-rose">Contact</Caps>
          </Rise>
          <h2 className="mt-5">
            <span className="block font-lxscript text-[clamp(3.6rem,9vw,6.4rem)] leading-[1] text-lx-ivory">
              <Lines text="Let's create" />
            </span>
            <span className="mt-2 block font-lxsans text-[clamp(1rem,2.4vw,1.4rem)] font-light uppercase tracking-[0.6em] text-lx-rose">
              <Lines text="together" delay={0.3} />
            </span>
          </h2>
          {c.intro && (
            <Rise delay={0.2}>
              <p className="mt-8 max-w-md font-lxserif text-xl font-light italic leading-relaxed text-lx-ivory/75">{c.intro}</p>
            </Rise>
          )}
          <Rise delay={0.3}>
            <ul className="mt-10 space-y-4">
              {c.email && (
                <li>
                  <a href={`mailto:${c.email}`} className="group flex items-center gap-4 font-lxserif text-xl text-lx-ivory/90">
                    <MailIcon className="h-[18px] w-[18px] text-lx-rose" />
                    <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]">{c.email}</span>
                  </a>
                </li>
              )}
              {socials.map(({ href, label, Icon }) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noreferrer" aria-label={label} className="group flex items-center gap-4 font-lxserif text-xl text-lx-ivory/90">
                    <Icon className="h-[18px] w-[18px] text-lx-rose" />
                    <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]">{label === "Link" ? href : handle(href)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Rise>
        </div>

        {c.showForm !== false && (
          <div className="relative lg:col-span-7">
            <AnimatePresence mode="wait">
              {status === "sent" ? (
                <motion.div key="sent" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }} className="flex min-h-[420px] flex-col items-center justify-center border border-lx-ivory/15 p-10 text-center">
                  <Spark className="h-8 w-8 text-lx-rose" />
                  <p className="mt-6 font-lxscript text-5xl">Thank you</p>
                  <p className="mt-4 max-w-sm font-lxserif text-xl italic text-lx-ivory/80">{c.formSuccessMessage || "I'll be in touch soon ♡"}</p>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={onSubmit} exit={{ opacity: 0, y: -20 }} className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
                  <Rise className="relative">
                    <input id="lx-name" name="name" required autoComplete="name" placeholder="Name" className={field} />
                    <label htmlFor="lx-name" className={lab}>Your name</label>
                  </Rise>
                  <Rise className="relative" delay={0.05}>
                    <input id="lx-email" name="email" type="email" required autoComplete="email" placeholder="Email" className={field} />
                    <label htmlFor="lx-email" className={lab}>Email</label>
                  </Rise>
                  <Rise className="relative" delay={0.1}>
                    <input id="lx-brand" name="brand" autoComplete="organization" placeholder="Brand" className={field} />
                    <label htmlFor="lx-brand" className={lab}>Brand</label>
                  </Rise>
                  <Rise className="relative" delay={0.15}>
                    <label htmlFor="lx-budget" className="font-lxsans text-[0.64rem] uppercase tracking-[0.3em] text-lx-ivory/55">Budget</label>
                    <select id="lx-budget" name="budget" defaultValue="" className="mt-2 w-full border-0 border-b border-lx-ivory/25 bg-transparent px-0 pb-3 font-lxserif text-xl text-lx-ivory outline-none focus:border-lx-rose [&>option]:text-lx-espresso">
                      <option value="" disabled>Choose a range</option>
                      <option>Under $500</option>
                      <option>$500 – $1,500</option>
                      <option>$1,500 – $5,000</option>
                      <option>$5,000+</option>
                      <option>Not sure yet</option>
                    </select>
                  </Rise>
                  <Rise className="relative sm:col-span-2" delay={0.2}>
                    <textarea ref={message} id="lx-msg" name="message" required rows={4} placeholder="Message" className={`${field} resize-none`} />
                    <label htmlFor="lx-msg" className={lab}>Tell me about the project</label>
                  </Rise>
                  <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                  <Rise className="flex flex-wrap items-center gap-6 sm:col-span-2" delay={0.25}>
                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="group relative overflow-hidden rounded-full bg-lx-ivory px-10 py-4 font-lxsans text-[0.68rem] uppercase tracking-[0.32em] text-lx-espresso disabled:opacity-60"
                    >
                      <span className="absolute inset-0 -translate-x-full bg-lx-rose transition-transform duration-700 ease-soft group-hover:translate-x-0" />
                      <span className="relative">{status === "sending" ? "Sending…" : "Send enquiry"}</span>
                    </button>
                    {status === "error" && (
                      <p role="alert" className="font-lxserif italic text-lx-rose">
                        Something went wrong — please email me directly{c.email ? ` at ${c.email}` : ""}.
                      </p>
                    )}
                  </Rise>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
