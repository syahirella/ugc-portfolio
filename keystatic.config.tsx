import { config, fields, singleton } from "@keystatic/core";
import { BODY_FONTS, DEFAULT_FONTS, HEADING_FONTS, NAME_FONTS, options } from "./lib/fontChoices";

/**
 * Keystatic editor configuration.
 * Everything a visitor sees on the site is an editable field here.
 * You (the site owner) never need to touch this file: edit content at /admin.
 */

// Your Keystatic Cloud project, written as "team-name/project-name" (from keystatic.cloud).
const KEYSTATIC_CLOUD_PROJECT = process.env.NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT || "syahirella/ugc-portfolio";

const isDev = process.env.NODE_ENV === "development";

// ───────────────────────── helpers ─────────────────────────
const hex = (label: string, description: string) =>
  fields.text({
    label,
    description,
    validation: { pattern: { regex: /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, message: "Use a colour code like #B0643F" } },
  });

const show = (what: string) =>
  fields.checkbox({
    label: `Show the ${what} section`,
    description: "Untick to hide this whole section from your website (nothing gets deleted).",
    defaultValue: true,
  });

// Videos are uploaded on GitHub (no size problems) and then PICKED here from a list.
// Uploading big videos through the editor itself is too slow, so it's deliberately not offered.
const VIDEO_UPLOAD_HELP =
  "First upload the video on GitHub (see EDITING-GUIDE.md, section 5), then pick it here. Vertical MP4, ideally under 10MB.";
const video = (label: string, description: string) =>
  fields.pathReference({
    label,
    description: `${description} ${VIDEO_UPLOAD_HELP}`,
    pattern: "public/uploads/videos/**",
  });

const image = (label: string, description: string, folder = "photos") =>
  fields.image({ label, description, directory: `public/uploads/${folder}`, publicPath: `/uploads/${folder}/` });

const textarea = (label: string, description?: string) => fields.text({ label, description, multiline: true });

const at = (name: string) => `content/site/${name}`;
const json = { data: "json" as const };

// ───────────────────────── config ─────────────────────────
export default config({
  storage: !isDev && KEYSTATIC_CLOUD_PROJECT ? { kind: "cloud" } : { kind: "local" },
  ...(KEYSTATIC_CLOUD_PROJECT ? { cloud: { project: KEYSTATIC_CLOUD_PROJECT } } : {}),

  ui: {
    brand: { name: "My Website" },
    navigation: {
      "Page sections (top to bottom)": [
        "hero",
        "brands",
        "portfolio",
        "stats",
        "about",
        "services",
        "testimonials",
        "contact",
        "footer",
      ],
      "Site settings": ["theme", "seo"],
      "The Sakura Edit page (/sakura)": ["sakura"],
    },
  },

  singletons: {
    // ─────────── THEME ───────────
    theme: singleton({
      label: "Look & feel (colours and fonts)",
      path: at("theme"),
      format: json,
      schema: {
        accentColor: hex("Accent colour", "Used for buttons, links and small highlights. Default: #B0643F (soft clay)."),
        backgroundColor: hex("Background colour", "The main page colour. Keep it light so text stays readable. Default: #F3EDE3 (cream)."),
        textColor: hex("Text colour", "Main text colour. Keep it dark for readability. Default: #231E19 (espresso)."),
        softColor: hex("Soft colour", "A light pastel used for coloured bands, cards and the shapes behind your photos. Default: #F0D5CB (blush)."),
        deepColor: hex("Deep colour", "A rich dark colour for the results band, the highlighted package and the footer. Default: #4A2B2A (cocoa)."),
        nameFont: fields.select({
          label: "✿ Font for your name",
          description: "The big “Syahirella” at the top of your main page. Handwritten ones look lovely here.",
          options: options(NAME_FONTS),
          defaultValue: DEFAULT_FONTS.nameFont,
        }),
        headingFont: fields.select({
          label: "✿ Font for headings",
          description: "Section titles, the ribbon words, prices and the little notes. Pick a readable one: headings have lots of words.",
          options: options(HEADING_FONTS),
          defaultValue: DEFAULT_FONTS.headingFont,
        }),
        bodyFont: fields.select({
          label: "✿ Font for normal text",
          description: "Paragraphs, buttons and menus. Keep it simple and easy to read.",
          options: options(BODY_FONTS),
          defaultValue: DEFAULT_FONTS.bodyFont,
        }),
        fontPairing: fields.select({
          label: "Font pairing (classic design only)",
          description: "Only changes the old design at /classic. For your main page, use the three ✿ font options above.",
          options: [
            { value: "editorial", label: "Editorial: Instrument Serif + Hanken Grotesk" },
            { value: "soft", label: "Soft modern: Fraunces + Figtree" },
          ],
          defaultValue: "editorial",
        }),
        showGrain: fields.checkbox({
          label: "Subtle film grain",
          description: "Adds a soft film texture over the page. Untick for a cleaner look.",
          defaultValue: true,
        }),
      },
    }),

    // ─────────── SEO ───────────
    seo: singleton({
      label: "Google & link previews (SEO)",
      path: at("seo"),
      format: json,
      schema: {
        title: fields.text({
          label: "Page title",
          description: "Shown in the browser tab and on Google. Ideal: under 60 characters, e.g. “Jane Doe, UGC Creator for Skincare Brands”.",
        }),
        description: textarea("Page description", "1–2 sentences shown under your title on Google. Ideal: 120–160 characters."),
        ogImage: image("Link preview image", "The picture shown when your link is shared. Use a 1200 × 630 px JPG under 1MB."),
        siteUrl: fields.text({
          label: "Your website address",
          description: "Your full web address, e.g. https://janedoe.com. Needed so link previews work. Update this after you connect your domain.",
        }),
      },
    }),

    // ─────────── HERO ───────────
    hero: singleton({
      label: "1 · Top of page (hero)",
      path: at("hero"),
      format: json,
      schema: {
        name: fields.text({ label: "Your name", description: "Also used in the top menu and footer." }),
        handle: fields.text({ label: "Your handle", description: "e.g. @janedoe" }),
        eyebrow: fields.text({ label: "Small line above your name", description: "e.g. “UGC Creator · Skincare & Lifestyle”" }),
        headline: textarea(
          "One-line positioning",
          "What you do and for whom, in one sentence. e.g. “Scroll-stopping short-form video for skincare brands.”"
        ),
        location: fields.text({ label: "Where you're based", description: "e.g. London, UK" }),
        ctaLabel: fields.text({ label: "Main button text", description: "e.g. “Work with me”. It scrolls down to your contact section." }),
        secondaryCtaLabel: fields.text({
          label: "Second button text",
          description: "e.g. “See my work”. Leave empty to hide it. It scrolls to your portfolio.",
        }),
        video: video("Hero video", "5–15 seconds is ideal. It plays silently on a loop."),
        poster: image(
          "Hero video cover image",
          "A still image shown while the video loads. Vertical JPG, about 1080 × 1920 px, under 300KB.",
          "posters"
        ),
        videoDescription: fields.text({
          label: "Describe the hero video (accessibility)",
          description: "A short description for people using screen readers, e.g. “Me applying serum in natural light”.",
        }),
      },
    }),

    // ─────────── BRANDS ───────────
    brands: singleton({
      label: "2 · Brand logos strip",
      path: at("brands"),
      format: json,
      schema: {
        enabled: show("brand logos"),
        heading: fields.text({ label: "Small heading", description: "e.g. “Trusted by” or “Brands I've created for”." }),
        items: fields.array(
          fields.object({
            name: fields.text({ label: "Brand name", validation: { isRequired: true } }),
            logo: image("Logo (optional)", "A transparent PNG or SVG works best, in one dark colour, about 400 px wide.", "brands"),
          }),
          {
            label: "Brands",
            description: "Drag to reorder. If you don't upload a logo, the brand name is shown in elegant text instead.",
            itemLabel: (p) => p.fields.name.value || "New brand",
          }
        ),
      },
    }),

    // ─────────── PORTFOLIO ───────────
    portfolio: singleton({
      label: "3 · Portfolio videos",
      path: at("portfolio"),
      format: json,
      schema: {
        enabled: show("portfolio"),
        heading: fields.text({ label: "Heading", description: "e.g. “Selected work”" }),
        intro: textarea("Intro text", "One short sentence under the heading."),
        showFilters: fields.checkbox({
          label: "Show filter buttons",
          description: "Shows buttons like “All · Testimonial · Unboxing” built from your video types.",
          defaultValue: true,
        }),
        ribbonWords: fields.array(fields.text({ label: "Word or phrase", validation: { isRequired: true } }), {
          label: "Ribbon words",
          description:
            "The words on the two crossing pink and green ribbons under your videos. Add, change, delete or drag to reorder. Keep each one short (1–3 words).",
          itemLabel: (props) => props.value || "New word",
        }),
        items: fields.array(
          fields.object({
            show: fields.checkbox({
              label: "Show on website",
              description: "Untick to hide this video without deleting it.",
              defaultValue: true,
            }),
            title: fields.text({ label: "Video title", description: "Short, e.g. “Glass skin in 3 steps”.", validation: { isRequired: true } }),
            brand: fields.text({
              label: "Brand",
              description: "Who it was made for. Leave EMPTY to label it as “Spec work” (a sample you made on your own).",
            }),
            videoType: fields.text({
              label: "Video type",
              description:
                "e.g. Testimonial, Unboxing, Tutorial, Product demo, Hook variations, Voiceover. Videos with the exact same type are grouped under one filter button.",
            }),
            video: video("Video file", "Click the box and choose your video from the list."),
            poster: image(
              "Cover image (thumbnail)",
              "A still from the video shown before it plays. Vertical JPG, 720 × 1280 px, under 200KB.",
              "posters"
            ),
            featured: fields.checkbox({
              label: "✿ Feature as a case study (The Sakura Edit page)",
              description: "Shows this video as a mini case study on /sakura. 2–3 videos look best. Only the details you fill in below are shown.",
            }),
            objective: textarea("Case study · Campaign objective", "Optional. What the brand wanted to achieve. Leave empty to hide."),
            direction: textarea("Case study · Creative direction", "Optional. Your idea / storytelling approach. Leave empty to hide."),
            role: fields.text({ label: "Case study · My role", description: "Optional, e.g. “Concept, styling, filming & editing”. Leave empty to hide." }),
            deliverables: fields.text({ label: "Case study · Deliverables", description: "Optional, e.g. “1 TikTok + 1 Instagram Reel”. Leave empty to hide." }),
            results: textarea("Case study · Results", "Optional. Real numbers only, e.g. “78.5K views”. Leave empty to hide."),
          }),
          {
            label: "Videos",
            description:
              "Drag to reorder: the first videos show first. Untick “Show on website” to hide one without deleting it.",
            itemLabel: (p) =>
              `${p.fields.show.value === false ? "(hidden) " : ""}${p.fields.title.value || "New video"} · ${
                p.fields.brand.value || "Spec work"
              }`,
          }
        ),
      },
    }),

    // ─────────── STATS ───────────
    stats: singleton({
      label: "4 · Results & stats",
      path: at("stats"),
      format: json,
      schema: {
        enabled: show("stats"),
        heading: fields.text({ label: "Heading", description: "e.g. “Results that speak”" }),
        items: fields.array(
          fields.object({
            value: fields.text({ label: "Number", description: "Write it how you want it shown, e.g. 2.4M, 4.8%, 120+, 3x" }),
            label: fields.text({ label: "What it means", description: "e.g. “organic views”" }),
            note: fields.text({ label: "Small note (optional)", description: "e.g. “across client campaigns, 2024”" }),
          }),
          {
            label: "Stats",
            description: "3 or 4 numbers look best. Drag to reorder.",
            itemLabel: (p) => `${p.fields.value.value} ${p.fields.label.value || "New stat"}`,
          }
        ),
      },
    }),

    // ─────────── ABOUT ───────────
    about: singleton({
      label: "5 · About me",
      path: at("about"),
      format: json,
      schema: {
        enabled: show("about"),
        heading: fields.text({ label: "Heading", description: "e.g. “Hi, I'm Jane”" }),
        bio: textarea("Your bio", "2–4 short paragraphs. Leave an empty line between paragraphs."),
        photo: image("Your photo", "A portrait photo (4:5 shape), about 1000 × 1250 px, JPG under 500KB."),
        photoAlt: fields.text({
          label: "Describe your photo (accessibility)",
          description: "e.g. “Jane smiling, holding a skincare bottle”.",
        }),
        photoCaption: fields.text({
          label: "Photo caption",
          description: "The handwritten words under your polaroid photo, e.g. “the girl behind it all ✿”.",
        }),
        photoNote: fields.text({
          label: "Note on the back of the polaroid",
          description: "Visitors can tap your polaroid to flip it over and read this little handwritten note. Leave empty to turn flipping off.",
          multiline: true,
        }),
        facts: fields.array(
          fields.object({
            label: fields.text({ label: "Label", description: "e.g. “Niches”" }),
            value: fields.text({ label: "Value", description: "e.g. “Skincare, beauty, lifestyle”" }),
          }),
          {
            label: "Quick facts",
            description: "Small details shown next to your bio. Drag to reorder.",
            itemLabel: (p) => `${p.fields.label.value || "Fact"}: ${p.fields.value.value}`,
          }
        ),
      },
    }),

    // ─────────── SERVICES ───────────
    services: singleton({
      label: "6 · Services & packages (prices)",
      path: at("services"),
      format: json,
      schema: {
        enabled: show("services"),
        heading: fields.text({ label: "Heading", description: "e.g. “Ways to work together”" }),
        intro: textarea("Intro text"),
        showRates: fields.checkbox({
          label: "Show my prices",
          description: "Ticked = show the price on each package. Unticked = show the text below instead (e.g. “Enquire for rates”).",
          defaultValue: true,
        }),
        hiddenRatesLabel: fields.text({ label: "Text shown when prices are hidden", description: "e.g. “Enquire for rates”" }),
        packages: fields.array(
          fields.object({
            name: fields.text({ label: "Package name", description: "e.g. “The Starter”" }),
            price: fields.text({ label: "Price", description: "Write it exactly as you want it shown, e.g. “from $350” or “£250”." }),
            priceNote: fields.text({ label: "Small text after price", description: "e.g. “per video” or “per month”" }),
            description: textarea("Short description"),
            features: fields.array(fields.text({ label: "Item" }), {
              label: "What's included",
              description: "One item each. Drag to reorder.",
              itemLabel: (p) => p.value || "New item",
            }),
            category: fields.select({
              label: "Type of package (The Sakura Edit page)",
              description: "Influencer = posted on your own Instagram/TikTok. UGC = content the brand posts on its own channels or ads.",
              options: [
                { label: "Influencer & social media collaboration", value: "influencer" },
                { label: "UGC content creation", value: "ugc" },
              ],
              defaultValue: "influencer",
            }),
            featured: fields.checkbox({
              label: "Highlight this package",
              description: "Gives it a “Most popular” badge. Use on one package only.",
            }),
          }),
          {
            label: "Packages",
            description: "3 packages look best. Drag to reorder.",
            itemLabel: (p) => `${p.fields.name.value || "New package"} ${p.fields.price.value ? `(${p.fields.price.value})` : ""}`,
          }
        ),
        addOns: fields.text({
          label: "Add-ons line (optional)",
          description: "One line under the packages, e.g. “Add-ons: raw footage, whitelisting, usage rights, rush delivery.”",
        }),
      },
    }),

    // ─────────── TESTIMONIALS ───────────
    testimonials: singleton({
      label: "7 · Testimonials",
      path: at("testimonials"),
      format: json,
      schema: {
        enabled: show("testimonials"),
        heading: fields.text({ label: "Heading", description: "e.g. “Kind words”" }),
        items: fields.array(
          fields.object({
            quote: textarea("Quote"),
            name: fields.text({ label: "Person's name" }),
            role: fields.text({ label: "Their role", description: "e.g. “Head of Growth”" }),
            company: fields.text({ label: "Brand / company" }),
          }),
          {
            label: "Testimonials",
            description: "Drag to reorder.",
            itemLabel: (p) =>
              p.fields.name.value
                ? `${p.fields.name.value}${p.fields.company.value ? `, ${p.fields.company.value}` : ""}`
                : "New testimonial",
          }
        ),
      },
    }),

    // ─────────── CONTACT ───────────
    contact: singleton({
      label: "8 · Contact & socials",
      path: at("contact"),
      format: json,
      schema: {
        enabled: show("contact"),
        heading: fields.text({ label: "Heading", description: "e.g. “Let's make something”" }),
        intro: textarea("Intro text"),
        email: fields.text({ label: "Email address", description: "Brands can tap this to email you." }),
        instagram: fields.text({
          label: "Instagram link",
          description: "Full link, e.g. https://instagram.com/yourhandle. Leave empty to hide.",
        }),
        tiktok: fields.text({
          label: "TikTok link",
          description: "Full link, e.g. https://tiktok.com/@yourhandle. Leave empty to hide.",
        }),
        otherLinks: fields.array(
          fields.object({
            label: fields.text({ label: "Link name" }),
            url: fields.text({ label: "Full link (https://…)" }),
          }),
          {
            label: "Other links (optional)",
            description: "e.g. YouTube, LinkedIn, your media kit PDF.",
            itemLabel: (p) => p.fields.label.value || "New link",
          }
        ),
        showForm: fields.checkbox({
          label: "Show enquiry form",
          description: "Works straight away. Add a free Formspree form ID below to receive messages in your inbox (see EDITING-GUIDE.md).",
          defaultValue: true,
        }),
        formspreeId: fields.text({
          label: "Formspree form ID",
          description: "The code at the end of your Formspree link, e.g. for https://formspree.io/f/xyzabcde type: xyzabcde",
        }),
        formSuccessMessage: fields.text({
          label: "Message after the form is sent",
          description: "e.g. “Thank you! I'll reply within 48 hours.”",
        }),
      },
    }),

    // ─────────── THE SAKURA EDIT (/sakura) ───────────
    sakura: singleton({
      label: "✿ The Sakura Edit page extras",
      path: at("sakura"),
      format: json,
      schema: {
        tagline: fields.text({ label: "Big tagline at the top", description: "e.g. “Your brand, through my creative lens.”" }),
        differenceHeading: fields.text({ label: "“The Syahirella Difference” headline", description: "e.g. “More than just pretty content.”" }),
        pillars: fields.array(
          fields.object({ title: fields.text({ label: "Title" }), text: textarea("One or two sentences") }),
          { label: "Why work with me (4 look best)", itemLabel: (p) => p.fields.title.value || "New pillar" }
        ),
        process: fields.array(
          fields.object({ title: fields.text({ label: "Step title" }), text: textarea("What happens") }),
          { label: "Collaboration process steps", itemLabel: (p) => p.fields.title.value || "New step" }
        ),
        ugcIntro: textarea("UGC content creation — explanation"),
        influencerIntro: textarea("Influencer collaborations — explanation"),
        ugcTopics: fields.array(fields.text({ label: "Item" }), {
          label: "UGC — things brands can enquire about",
          itemLabel: (p) => p.value || "New item",
        }),
        musicTrack: fields.file({
          label: "Background music (optional MP3)",
          description: "Upload a track you have the rights to use. Leave empty to use the built-in gentle sakura melody. Music is always off until a visitor presses play.",
          directory: "public/uploads/music",
          publicPath: "/uploads/music/",
        }),
        musicTitle: fields.text({ label: "Music title shown in the player", description: "e.g. “Sakura Breeze”" }),
      },
    }),

    // ─────────── FOOTER ───────────
    footer: singleton({
      label: "9 · Footer",
      path: at("footer"),
      format: json,
      schema: {
        tagline: fields.text({ label: "Footer line", description: "A short sign-off, e.g. “Made with care in London.”" }),
      },
    }),
  },
});
