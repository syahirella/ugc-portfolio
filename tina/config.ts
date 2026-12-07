import { defineConfig } from "tinacms";

/**
 * TinaCMS configuration.
 * Everything a visitor sees on the site is defined here as an editable field.
 * You (the site owner) never need to touch this file — edit content at /admin.
 */

// Vercel sets these automatically. Locally it falls back to "main".
const branch =
  process.env.NEXT_PUBLIC_TINA_BRANCH ||
  process.env.VERCEL_GIT_COMMIT_REF ||
  process.env.HEAD ||
  "main";

// Small helpers so every section gets the same friendly "Show this section" switch.
const showSection = (label: string) => ({
  type: "boolean" as const,
  name: "enabled",
  label: `Show the ${label} section`,
  description: "Switch off to hide this whole section from your website (nothing gets deleted).",
});

const videoField = (name: string, label: string, description: string) => ({
  type: "image" as const,
  name,
  label,
  description,
  accept: "video" as const,
  uploadDir: () => "videos",
});

const imageField = (name: string, label: string, description: string, dir = "photos") => ({
  type: "image" as const,
  name,
  label,
  description,
  accept: "image" as const,
  uploadDir: () => dir,
});

export default defineConfig({
  branch,
  clientId: process.env.NEXT_PUBLIC_TINA_CLIENT_ID || null,
  token: process.env.TINA_TOKEN || null,

  build: {
    outputFolder: "admin",
    publicFolder: "public",
  },
  media: {
    tina: {
      mediaRoot: "uploads",
      publicFolder: "public",
    },
  },

  schema: {
    collections: [
      {
        name: "site",
        label: "My Website",
        path: "content/site",
        format: "json",
        ui: {
          // There is exactly one homepage — no accidental creating or deleting.
          allowedActions: { create: false, delete: false },
          router: () => "/",
        },
        fields: [
          // ─────────────────────────── THEME ───────────────────────────
          {
            type: "object",
            name: "theme",
            label: "Look & feel (colours and fonts)",
            description: "Change the colours and fonts of the whole website.",
            fields: [
              {
                type: "string",
                name: "accentColor",
                label: "Accent colour",
                description: "Used for buttons, links and small highlights. Default: #B0643F (soft clay).",
                ui: { component: "color", colorFormat: "hex" } as never,
              },
              {
                type: "string",
                name: "backgroundColor",
                label: "Background colour",
                description: "The main page colour. Keep it light so text stays readable. Default: #F3EDE3 (cream).",
                ui: { component: "color", colorFormat: "hex" } as never,
              },
              {
                type: "string",
                name: "textColor",
                label: "Text colour",
                description: "Main text colour. Keep it dark for readability. Default: #231E19 (espresso).",
                ui: { component: "color", colorFormat: "hex" } as never,
              },
              {
                type: "string",
                name: "fontPairing",
                label: "Font pairing",
                description: "Pick the style of your headings and body text.",
                options: [
                  { value: "editorial", label: "Editorial — Instrument Serif + Hanken Grotesk" },
                  { value: "soft", label: "Soft modern — Fraunces + Figtree" },
                ],
              },
              {
                type: "boolean",
                name: "showGrain",
                label: "Subtle film grain",
                description: "Adds a soft film texture over the page. Switch off for a cleaner look.",
              },
            ],
          },

          // ─────────────────────────── SEO ───────────────────────────
          {
            type: "object",
            name: "seo",
            label: "Google & link previews (SEO)",
            description: "How your site appears on Google and when your link is shared in DMs, WhatsApp, email etc.",
            fields: [
              {
                type: "string",
                name: "title",
                label: "Page title",
                description: "Shown in the browser tab and on Google. Ideal: under 60 characters, e.g. “Jane Doe — UGC Creator for Skincare Brands”.",
              },
              {
                type: "string",
                name: "description",
                label: "Page description",
                description: "1–2 sentences shown under your title on Google. Ideal: 120–160 characters.",
                ui: { component: "textarea" },
              },
              imageField(
                "ogImage",
                "Link preview image",
                "The picture shown when your link is shared. Use a 1200 × 630 px JPG under 1MB.",
              ),
              {
                type: "string",
                name: "siteUrl",
                label: "Your website address",
                description: "Your full web address, e.g. https://janedoe.com — needed so link previews work. Update this after you connect your domain.",
              },
            ],
          },

          // ─────────────────────────── HERO ───────────────────────────
          {
            type: "object",
            name: "hero",
            label: "1 · Top of page (hero)",
            description: "The first thing brands see. Keep it short and confident.",
            fields: [
              {
                type: "string",
                name: "name",
                label: "Your name",
                description: "Also used in the top menu and footer.",
              },
              { type: "string", name: "handle", label: "Your handle", description: "e.g. @janedoe" },
              {
                type: "string",
                name: "eyebrow",
                label: "Small line above your name",
                description: "e.g. “UGC Creator · Skincare & Lifestyle”",
              },
              {
                type: "string",
                name: "headline",
                label: "One-line positioning",
                description: "What you do and for whom, in one sentence. e.g. “Scroll-stopping short-form video for skincare brands.”",
                ui: { component: "textarea" },
              },
              { type: "string", name: "location", label: "Where you're based", description: "e.g. London, UK" },
              {
                type: "string",
                name: "ctaLabel",
                label: "Main button text",
                description: "e.g. “Work with me”. It scrolls down to your contact section.",
              },
              {
                type: "string",
                name: "secondaryCtaLabel",
                label: "Second button text",
                description: "e.g. “See my work”. Leave empty to hide it. It scrolls to your portfolio.",
              },
              videoField(
                "video",
                "Hero video",
                "Upload a vertical (9:16) MP4 under 10MB, ideally 5–15 seconds. It plays silently on a loop.",
              ),
              imageField(
                "poster",
                "Hero video cover image",
                "A still image shown while the video loads. Vertical JPG, about 1080 × 1920 px, under 300KB.",
                "posters",
              ),
              {
                type: "string",
                name: "videoDescription",
                label: "Describe the hero video (accessibility)",
                description: "A short description for people using screen readers, e.g. “Me applying serum in natural light”.",
              },
            ],
          },

          // ─────────────────────────── BRANDS ───────────────────────────
          {
            type: "object",
            name: "brands",
            label: "2 · Brand logos strip",
            fields: [
              showSection("brand logos"),
              {
                type: "string",
                name: "heading",
                label: "Small heading",
                description: "e.g. “Trusted by” or “Brands I've created for”.",
              },
              {
                type: "object",
                name: "items",
                label: "Brands",
                description: "Drag to reorder. If you don't upload a logo, the brand name is shown in elegant text instead.",
                list: true,
                ui: {
                  itemProps: (item) => ({ label: item?.name || "New brand" }),
                  defaultItem: { name: "Brand name" },
                },
                fields: [
                  { type: "string", name: "name", label: "Brand name", required: true },
                  imageField(
                    "logo",
                    "Logo (optional)",
                    "A transparent PNG or SVG works best, in one dark colour, about 400 px wide.",
                    "brands",
                  ),
                ],
              },
            ],
          },

          // ─────────────────────────── PORTFOLIO ───────────────────────────
          {
            type: "object",
            name: "portfolio",
            label: "3 · Portfolio videos",
            fields: [
              showSection("portfolio"),
              { type: "string", name: "heading", label: "Heading", description: "e.g. “Selected work”" },
              {
                type: "string",
                name: "intro",
                label: "Intro text",
                description: "One short sentence under the heading.",
                ui: { component: "textarea" },
              },
              {
                type: "boolean",
                name: "showFilters",
                label: "Show filter buttons",
                description: "Shows buttons like “All · Testimonial · Unboxing” built from your video types.",
              },
              {
                type: "object",
                name: "items",
                label: "Videos",
                description: "Drag to reorder — the first videos show first. Use the “Show on website” switch to hide one without deleting it.",
                list: true,
                ui: {
                  itemProps: (item) => ({
                    label: `${item?.show === false ? "(hidden) " : ""}${item?.title || "New video"}${
                      item?.brand ? ` — ${item.brand}` : " — Spec work"
                    }`,
                  }),
                  defaultItem: { title: "New video", videoType: "Testimonial", show: true },
                },
                fields: [
                  {
                    type: "boolean",
                    name: "show",
                    label: "Show on website",
                    description: "Switch off to hide this video without deleting it.",
                  },
                  { type: "string", name: "title", label: "Video title", description: "Short, e.g. “Glass skin in 3 steps”.", required: true },
                  {
                    type: "string",
                    name: "brand",
                    label: "Brand",
                    description: "Who it was made for. Leave EMPTY to label it as “Spec work” (a sample you made on your own).",
                  },
                  {
                    type: "string",
                    name: "videoType",
                    label: "Video type",
                    description: "e.g. Testimonial, Unboxing, Tutorial, Product demo, Hook variations, Voiceover. Videos with the exact same type are grouped under one filter button.",
                  },
                  videoField(
                    "video",
                    "Video file",
                    "Upload a vertical (9:16) MP4 under 10MB. Tip: compress it free at handbrake.fr or freeconvert.com first.",
                  ),
                  imageField(
                    "poster",
                    "Cover image (thumbnail)",
                    "A still from the video shown before it plays. Vertical JPG, 720 × 1280 px, under 200KB.",
                    "posters",
                  ),
                ],
              },
            ],
          },

          // ─────────────────────────── STATS ───────────────────────────
          {
            type: "object",
            name: "stats",
            label: "4 · Results & stats",
            fields: [
              showSection("stats"),
              { type: "string", name: "heading", label: "Heading", description: "e.g. “Results that speak”" },
              {
                type: "object",
                name: "items",
                label: "Stats",
                description: "3 or 4 numbers look best. Drag to reorder.",
                list: true,
                ui: {
                  itemProps: (item) => ({ label: `${item?.value || ""} ${item?.label || "New stat"}` }),
                  defaultItem: { value: "100+", label: "New stat" },
                },
                fields: [
                  {
                    type: "string",
                    name: "value",
                    label: "Number",
                    description: "Write it how you want it shown, e.g. 2.4M, 4.8%, 120+, 3x",
                  },
                  { type: "string", name: "label", label: "What it means", description: "e.g. “organic views”" },
                  { type: "string", name: "note", label: "Small note (optional)", description: "e.g. “across client campaigns, 2024”" },
                ],
              },
            ],
          },

          // ─────────────────────────── ABOUT ───────────────────────────
          {
            type: "object",
            name: "about",
            label: "5 · About me",
            fields: [
              showSection("about"),
              { type: "string", name: "heading", label: "Heading", description: "e.g. “Hi, I'm Jane”" },
              {
                type: "string",
                name: "bio",
                label: "Your bio",
                description: "2–4 short paragraphs. Leave an empty line between paragraphs.",
                ui: { component: "textarea" },
              },
              imageField("photo", "Your photo", "A portrait photo (4:5 shape), about 1000 × 1250 px, JPG under 500KB."),
              {
                type: "string",
                name: "photoAlt",
                label: "Describe your photo (accessibility)",
                description: "e.g. “Jane smiling, holding a skincare bottle”.",
              },
              {
                type: "object",
                name: "facts",
                label: "Quick facts",
                description: "Small details shown next to your bio. Drag to reorder.",
                list: true,
                ui: {
                  itemProps: (item) => ({ label: `${item?.label || "Fact"}: ${item?.value || ""}` }),
                  defaultItem: { label: "Label", value: "Value" },
                },
                fields: [
                  { type: "string", name: "label", label: "Label", description: "e.g. “Niches”" },
                  { type: "string", name: "value", label: "Value", description: "e.g. “Skincare, beauty, lifestyle”" },
                ],
              },
            ],
          },

          // ─────────────────────────── SERVICES ───────────────────────────
          {
            type: "object",
            name: "services",
            label: "6 · Services & packages (prices)",
            fields: [
              showSection("services"),
              { type: "string", name: "heading", label: "Heading", description: "e.g. “Ways to work together”" },
              { type: "string", name: "intro", label: "Intro text", ui: { component: "textarea" } },
              {
                type: "boolean",
                name: "showRates",
                label: "Show my prices",
                description: "ON = show the price on each package. OFF = show the text below instead (e.g. “Enquire for rates”).",
              },
              {
                type: "string",
                name: "hiddenRatesLabel",
                label: "Text shown when prices are hidden",
                description: "e.g. “Enquire for rates”",
              },
              {
                type: "object",
                name: "packages",
                label: "Packages",
                description: "3 packages look best. Drag to reorder.",
                list: true,
                ui: {
                  itemProps: (item) => ({ label: `${item?.name || "New package"} ${item?.price ? `(${item.price})` : ""}` }),
                  defaultItem: { name: "New package", price: "from $300", features: ["What's included"] },
                },
                fields: [
                  { type: "string", name: "name", label: "Package name", description: "e.g. “The Starter”" },
                  {
                    type: "string",
                    name: "price",
                    label: "Price",
                    description: "Write it exactly as you want it shown, e.g. “from $350” or “£250”.",
                  },
                  { type: "string", name: "priceNote", label: "Small text after price", description: "e.g. “per video” or “per month”" },
                  { type: "string", name: "description", label: "Short description", ui: { component: "textarea" } },
                  {
                    type: "string",
                    name: "features",
                    label: "What's included",
                    description: "One item per line. Drag to reorder.",
                    list: true,
                  },
                  {
                    type: "boolean",
                    name: "featured",
                    label: "Highlight this package",
                    description: "Gives it a “Most popular” badge. Use on one package only.",
                  },
                ],
              },
              {
                type: "string",
                name: "addOns",
                label: "Add-ons line (optional)",
                description: "One line under the packages, e.g. “Add-ons: raw footage, whitelisting, usage rights, rush delivery.”",
              },
            ],
          },

          // ─────────────────────────── TESTIMONIALS ───────────────────────────
          {
            type: "object",
            name: "testimonials",
            label: "7 · Testimonials",
            fields: [
              showSection("testimonials"),
              { type: "string", name: "heading", label: "Heading", description: "e.g. “Kind words”" },
              {
                type: "object",
                name: "items",
                label: "Testimonials",
                description: "Drag to reorder.",
                list: true,
                ui: {
                  itemProps: (item) => ({ label: item?.name ? `${item.name}${item.company ? `, ${item.company}` : ""}` : "New testimonial" }),
                  defaultItem: { quote: "What they said…", name: "Name", role: "Role", company: "Brand" },
                },
                fields: [
                  { type: "string", name: "quote", label: "Quote", ui: { component: "textarea" } },
                  { type: "string", name: "name", label: "Person's name" },
                  { type: "string", name: "role", label: "Their role", description: "e.g. “Head of Growth”" },
                  { type: "string", name: "company", label: "Brand / company" },
                ],
              },
            ],
          },

          // ─────────────────────────── CONTACT ───────────────────────────
          {
            type: "object",
            name: "contact",
            label: "8 · Contact & socials",
            fields: [
              showSection("contact"),
              { type: "string", name: "heading", label: "Heading", description: "e.g. “Let's make something”" },
              { type: "string", name: "intro", label: "Intro text", ui: { component: "textarea" } },
              { type: "string", name: "email", label: "Email address", description: "Brands can tap this to email you." },
              {
                type: "string",
                name: "instagram",
                label: "Instagram link",
                description: "Full link, e.g. https://instagram.com/yourhandle — leave empty to hide.",
              },
              {
                type: "string",
                name: "tiktok",
                label: "TikTok link",
                description: "Full link, e.g. https://tiktok.com/@yourhandle — leave empty to hide.",
              },
              {
                type: "object",
                name: "otherLinks",
                label: "Other links (optional)",
                description: "e.g. YouTube, LinkedIn, your media kit PDF.",
                list: true,
                ui: {
                  itemProps: (item) => ({ label: item?.label || "New link" }),
                  defaultItem: { label: "LinkedIn", url: "https://" },
                },
                fields: [
                  { type: "string", name: "label", label: "Link name" },
                  { type: "string", name: "url", label: "Full link (https://…)" },
                ],
              },
              {
                type: "boolean",
                name: "showForm",
                label: "Show enquiry form",
                description: "Needs a free Formspree form ID below (see EDITING-GUIDE.md).",
              },
              {
                type: "string",
                name: "formspreeId",
                label: "Formspree form ID",
                description: "The code at the end of your Formspree link, e.g. for https://formspree.io/f/xyzabcde type: xyzabcde",
              },
              {
                type: "string",
                name: "formSuccessMessage",
                label: "Message after the form is sent",
                description: "e.g. “Thank you! I'll reply within 48 hours.”",
              },
            ],
          },

          // ─────────────────────────── FOOTER ───────────────────────────
          {
            type: "object",
            name: "footer",
            label: "9 · Footer",
            fields: [
              {
                type: "string",
                name: "tagline",
                label: "Footer line",
                description: "A short sign-off, e.g. “Made with care in London.”",
              },
            ],
          },
        ],
      },
    ],
  },
});

