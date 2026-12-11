// Loose types for the content stored in content/site/home.json.
// Every field is optional because you can leave anything empty in the editor.
type Maybe<T> = T | null | undefined;

export type SiteContent = {
  theme?: Maybe<{
    nameFont?: Maybe<string>;
    headingFont?: Maybe<string>;
    bodyFont?: Maybe<string>;
    accentColor?: Maybe<string>;
    backgroundColor?: Maybe<string>;
    textColor?: Maybe<string>;
    softColor?: Maybe<string>;
    deepColor?: Maybe<string>;
    fontPairing?: Maybe<string>;
    showGrain?: Maybe<boolean>;
  }>;
  seo?: Maybe<{ title?: Maybe<string>; description?: Maybe<string>; ogImage?: Maybe<string>; siteUrl?: Maybe<string> }>;
  hero?: Maybe<{
    name?: Maybe<string>;
    handle?: Maybe<string>;
    eyebrow?: Maybe<string>;
    headline?: Maybe<string>;
    location?: Maybe<string>;
    ctaLabel?: Maybe<string>;
    secondaryCtaLabel?: Maybe<string>;
    video?: Maybe<string>;
    poster?: Maybe<string>;
    videoDescription?: Maybe<string>;
  }>;
  brands?: Maybe<{ enabled?: Maybe<boolean>; heading?: Maybe<string>; items?: Maybe<Maybe<BrandItem>[]> }>;
  portfolio?: Maybe<{
    enabled?: Maybe<boolean>;
    heading?: Maybe<string>;
    intro?: Maybe<string>;
    showFilters?: Maybe<boolean>;
    ribbonWords?: Maybe<Maybe<string>[]>;
    items?: Maybe<Maybe<PortfolioItem>[]>;
  }>;
  stats?: Maybe<{ enabled?: Maybe<boolean>; heading?: Maybe<string>; items?: Maybe<Maybe<StatItem>[]> }>;
  about?: Maybe<{
    enabled?: Maybe<boolean>;
    heading?: Maybe<string>;
    bio?: Maybe<string>;
    photo?: Maybe<string>;
    photoAlt?: Maybe<string>;
    photoCaption?: Maybe<string>;
    photoNote?: Maybe<string>;
    facts?: Maybe<Maybe<{ label?: Maybe<string>; value?: Maybe<string> }>[]>;
  }>;
  services?: Maybe<{
    enabled?: Maybe<boolean>;
    heading?: Maybe<string>;
    intro?: Maybe<string>;
    showRates?: Maybe<boolean>;
    hiddenRatesLabel?: Maybe<string>;
    packages?: Maybe<Maybe<PackageItem>[]>;
    addOns?: Maybe<string>;
  }>;
  testimonials?: Maybe<{ enabled?: Maybe<boolean>; heading?: Maybe<string>; items?: Maybe<Maybe<TestimonialItem>[]> }>;
  contact?: Maybe<{
    enabled?: Maybe<boolean>;
    heading?: Maybe<string>;
    intro?: Maybe<string>;
    email?: Maybe<string>;
    instagram?: Maybe<string>;
    tiktok?: Maybe<string>;
    otherLinks?: Maybe<Maybe<{ label?: Maybe<string>; url?: Maybe<string> }>[]>;
    showForm?: Maybe<boolean>;
    formspreeId?: Maybe<string>;
    formSuccessMessage?: Maybe<string>;
  }>;
  footer?: Maybe<{ tagline?: Maybe<string> }>;
  sakura?: Maybe<{
    tagline?: Maybe<string>;
    differenceHeading?: Maybe<string>;
    pillars?: Maybe<Maybe<{ title?: Maybe<string>; text?: Maybe<string> }>[]>;
    process?: Maybe<Maybe<{ title?: Maybe<string>; text?: Maybe<string> }>[]>;
    ugcIntro?: Maybe<string>;
    influencerIntro?: Maybe<string>;
    ugcTopics?: Maybe<Maybe<string>[]>;
    musicTrack?: Maybe<string>;
    musicTitle?: Maybe<string>;
  }>;
};

export type BrandItem = { name?: Maybe<string>; logo?: Maybe<string> };
export type PortfolioItem = {
  show?: Maybe<boolean>;
  title?: Maybe<string>;
  brand?: Maybe<string>;
  videoType?: Maybe<string>;
  video?: Maybe<string>;
  poster?: Maybe<string>;
  featured?: Maybe<boolean>;
  objective?: Maybe<string>;
  direction?: Maybe<string>;
  role?: Maybe<string>;
  deliverables?: Maybe<string>;
  results?: Maybe<string>;
};
export type StatItem = { value?: Maybe<string>; label?: Maybe<string>; note?: Maybe<string> };
export type PackageItem = {
  name?: Maybe<string>;
  price?: Maybe<string>;
  priceNote?: Maybe<string>;
  description?: Maybe<string>;
  features?: Maybe<Maybe<string>[]>;
  featured?: Maybe<boolean>;
  category?: Maybe<string>;
};
export type TestimonialItem = { quote?: Maybe<string>; name?: Maybe<string>; role?: Maybe<string>; company?: Maybe<string> };
