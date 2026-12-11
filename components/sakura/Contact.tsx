"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import dynamic from "next/dynamic";
import type { SiteContent } from "@/lib/types";
import { InstagramIcon, LinkIcon, MailIcon, TikTokIcon } from "../ui/Icons";
import { chime } from "./Sound";
import { gust } from "./Petals";
import { Blossom, Folio, Lines, Rise, ease } from "./motion";

const LookPortrait = dynamic(() => import("../v5/LookPortrait"), { ssr: false });

type Status = "idle" | "sending" | "sent" | "error";
const kinds = ["UGC content", "Influencer collaboration", "Both", "Not sure yet"];

const field =
  "peer w-full border-0 border-b border-sk-choco/25 bg-transparent px-0 pb-3 pt-6 font-skserif text-[1.3rem] text-sk-choco placeholder-transparent outline-none transition-colors focus:border-sk-rose";
const lab =
  "pointer-events-none absolute left-0 top-6 font-sksans text-[0.6rem] uppercase tracking-[0.3em] text-sk-choco/55 transition-all duration-300 peer-focus:top-0 peer-focus:text-sk-rose peer-[:not(:placeholder-shown)]:top-0";

export default function Contact({ contact, name }: { contact: SiteContent["contact"]; name: string }) {
  const c = contact || {};
  const [status, setStatus] = useState<Status>("idle");
  const [kind, setKind] = useState("");
  const [pkg, setPkg] = useState("");
  const message = useRef<HTMLTextAreaElement>(null);
  const autoText = useRef("");
  const box = useRef<HTMLDivElement>(null);
  const near = useInView(box, { once: true, margin: "400px 0px" });

  // choosing something on the menu starts the enquiry for them
  useEffect(() => {
    const onPick = (e: Event) => {
      const { name: n, price, category } = (e as CustomEvent<{ name?: string; price?: string; category?: string }>).detail || {};
      if (!n) return;
      setKind(category === "ugc" ? kinds[0] : kinds[1]);
      setPkg(`${n}${price ? ` (${price})` : ""}`);
      const area = message.current;
      if (!area || (area.value.trim() && area.value !== autoText.current)) return;
      const text = category === "ugc" ? `Hi! I'd love a quote for ${n}.\n\nWhat we need (deliverables, usage, timing):\n` : `Hi! I'd love to book ${n}${price ? ` (${price})` : ""}.\n\nA little about my brand and the project:\n`;
      area.value = text;
      autoText.current = text;
      setTimeout(() => {
        area.focus({ preventScroll: true });
        area.setSelectionRange(text.length, text.length);
      }, 1600);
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
      const body = `Name: ${data.get("name")}\nBrand: ${data.get("brand")}\nEmail: ${data.get("email")}\nCollaboration: ${data.get("collaboration")}\nPackage: ${data.get("package")}\nBudget: ${data.get("budget")}\n\n${data.get("message")}`;
      window.location.href = `mailto:${c.email || ""}?subject=${encodeURIComponent(`Collaboration enquiry — ${data.get("brand") || data.get("name")}`)}&body=${encodeURIComponent(body)}`;
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(`https://formspree.io/f/${c.formspreeId.trim()}`, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      chime();
      gust();
      form.reset();
      setKind("");
      setPkg("");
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
    <section id="contact" data-petals="0.6" data-folio="11" data-title="Let's create" data-bg="#F5D5DF" className="relative overflow-hidden py-28 sm:py-40">
      <div className="relative mx-auto grid max-w-[1320px] gap-16 px-5 sm:px-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Folio n="11">Contact</Folio>
          <h2 className="mt-6 font-skdisplay text-[clamp(3rem,8vw,6.6rem)] leading-[0.9] tracking-[-0.035em] text-sk-choco">
            <Lines text="Let's create" /> <em className="text-sk-rose"><Lines text="something beautiful." delay={0.12} /></em>
          </h2>

          {/* handwritten invitation */}
          <Rise delay={0.15} className="relative mt-12">
            <div className="relative rotate-[-1.5deg] bg-sk-ivory p-7 pb-6 shadow-[0_30px_60px_-36px_rgba(80,56,45,0.6)] sm:p-9">
              <span aria-hidden className="sk-lined pointer-events-none absolute inset-0 opacity-70" />
              <span aria-hidden className="absolute -top-3 left-10 h-7 w-24 rotate-[4deg] bg-sk-dusty/50" />
              <p className="relative font-skhand text-[1.65rem] leading-[1.3] text-sk-choco">{c.intro || "I'd love to hear about your brand."}</p>
              <motion.p
                initial={{ clipPath: "inset(0 100% 0 0)" }}
                whileInView={{ clipPath: "inset(0 0% 0 0)" }}
                viewport={{ once: true }}
                transition={{ duration: 2.2, delay: 0.6, ease: "easeInOut" }}
                className="relative mt-3 text-right font-sksign text-[3.4rem] leading-none text-sk-rose"
              >
                love, {name}
              </motion.p>
            </div>
          </Rise>

          <Rise delay={0.25}>
            <ul className="mt-12 space-y-4">
              {c.email && (
                <li>
                  <a href={`mailto:${c.email}`} className="group flex items-center gap-4 font-skserif text-xl text-sk-choco">
                    <MailIcon className="h-[18px] w-[18px] text-sk-rose" />
                    <span className="sk-link">{c.email}</span>
                  </a>
                </li>
              )}
              {socials.map(({ href, label, Icon }) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noreferrer" aria-label={`${label} (opens in a new tab)`} className="group flex items-center gap-4 font-skserif text-xl text-sk-choco">
                    <Icon className="h-[18px] w-[18px] text-sk-rose" />
                    <span className="sk-link">{label === "Link" ? href : handle(href)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Rise>

          {/* the creator character: her eyes follow the cursor (desktop) */}
          <div ref={box} className="pointer-events-none relative mt-10 hidden h-[300px] lg:block" aria-hidden>
            {near && <LookPortrait className="absolute bottom-0 left-0 h-full" alt="" mirror faceY={0.3} />}
            <span className="absolute bottom-24 left-[210px] rotate-[-6deg] font-skhand text-2xl text-sk-rose">can&rsquo;t wait to hear from you!</span>
          </div>
        </div>

        {c.showForm !== false && (
          <div className="relative lg:col-span-7">
            <AnimatePresence mode="wait">
              {status === "sent" ? (
                <motion.div key="sent" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease }} className="relative flex min-h-[520px] flex-col items-center justify-center rounded-[28px] bg-sk-ivory p-10 text-center shadow-[0_40px_80px_-50px_rgba(80,56,45,0.6)]">
                  {/* sealed envelope */}
                  <motion.svg viewBox="0 0 120 80" className="h-24 w-36" initial={{ y: 20 }} animate={{ y: 0 }} transition={{ duration: 1, ease }}>
                    <rect x="2" y="2" width="116" height="76" rx="4" fill="#FBF0E8" stroke="#D99AAE" />
                    <motion.path d="M2 4 L60 46 L118 4" fill="#F5D5DF" stroke="#D99AAE" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, delay: 0.2 }} />
                    <motion.circle cx="60" cy="46" r="10" fill="#722F37" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.9, type: "spring" }} />
                  </motion.svg>
                  <p className="mt-8 font-sksign text-6xl text-sk-rose">Thank you</p>
                  <p className="mt-4 max-w-sm font-skserif text-xl italic text-sk-choco/80">{c.formSuccessMessage || "I'll be in touch soon ♡"}</p>
                  <button type="button" onClick={() => setStatus("idle")} className="mt-8 font-sksans text-[0.6rem] uppercase tracking-[0.3em] text-sk-rose underline-offset-4 hover:underline">
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={onSubmit} exit={{ opacity: 0, y: -20 }} className="relative rounded-[28px] bg-sk-ivory/80 p-6 shadow-[0_40px_80px_-50px_rgba(80,56,45,0.6)] backdrop-blur sm:p-12">
                  <Blossom className="pointer-events-none absolute -right-5 -top-5 h-14 w-14 rotate-12" />
                  <fieldset>
                    <legend className="font-sksans text-[0.6rem] uppercase tracking-[0.3em] text-sk-choco/60">What would you like to create?</legend>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {kinds.map((k) => (
                        <button
                          key={k}
                          type="button"
                          aria-pressed={kind === k}
                          onClick={() => setKind(kind === k ? "" : k)}
                          className={`rounded-full border px-4 py-2.5 font-sksans text-[0.64rem] uppercase tracking-[0.18em] transition-colors duration-300 ${kind === k ? "border-sk-cherry bg-sk-cherry text-sk-ivory" : "border-sk-dusty/50 text-sk-choco hover:border-sk-rose hover:text-sk-rose"}`}
                        >
                          {k}
                        </button>
                      ))}
                    </div>
                    <input type="hidden" name="collaboration" value={kind} />
                  </fieldset>
                  <AnimatePresence>
                    {pkg && (
                      <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-5 flex items-center gap-3 font-skserif text-lg italic text-sk-rose">
                        <span>Selected: {pkg}</span>
                        <button type="button" aria-label="Clear selected package" onClick={() => setPkg("")} className="font-sksans text-xs not-italic text-sk-choco/50 hover:text-sk-cherry">
                          ✕
                        </button>
                      </motion.p>
                    )}
                  </AnimatePresence>
                  <input type="hidden" name="package" value={pkg} />

                  <div className="mt-6 grid gap-x-10 gap-y-7 sm:grid-cols-2">
                    <div className="relative">
                      <input id="sk-name" name="name" required autoComplete="name" placeholder="Name" className={field} />
                      <label htmlFor="sk-name" className={lab}>Your name</label>
                    </div>
                    <div className="relative">
                      <input id="sk-email" name="email" type="email" required autoComplete="email" placeholder="Email" className={field} />
                      <label htmlFor="sk-email" className={lab}>Email</label>
                    </div>
                    <div className="relative">
                      <input id="sk-brand" name="brand" autoComplete="organization" placeholder="Brand" className={field} />
                      <label htmlFor="sk-brand" className={lab}>Brand</label>
                    </div>
                    <div className="relative">
                      <label htmlFor="sk-budget" className="font-sksans text-[0.6rem] uppercase tracking-[0.3em] text-sk-choco/55">Budget</label>
                      <select id="sk-budget" name="budget" defaultValue="" className="mt-2 w-full border-0 border-b border-sk-choco/25 bg-transparent px-0 pb-3 font-skserif text-[1.3rem] text-sk-choco outline-none focus:border-sk-rose">
                        <option value="" disabled>Choose a range</option>
                        <option>Under $500</option>
                        <option>$500 – $1,500</option>
                        <option>$1,500 – $5,000</option>
                        <option>$5,000+</option>
                        <option>Not sure yet</option>
                      </select>
                    </div>
                    <div className="relative sm:col-span-2">
                      <textarea ref={message} id="sk-msg" name="message" required rows={4} placeholder="Message" className={`${field} resize-none`} />
                      <label htmlFor="sk-msg" className={lab}>Tell me about the project</label>
                    </div>
                  </div>
                  <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                  <div className="mt-10 flex flex-wrap items-center gap-6">
                    <button type="submit" data-sk="Send" disabled={status === "sending"} className="sk-btn sk-btn-dark disabled:opacity-60">
                      {status === "sending" ? "Sending…" : "Send my enquiry"}
                    </button>
                    {status === "error" && (
                      <p role="alert" className="font-skserif italic text-sk-cherry">
                        Something went wrong — please email me directly{c.email ? ` at ${c.email}` : ""}.
                      </p>
                    )}
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
