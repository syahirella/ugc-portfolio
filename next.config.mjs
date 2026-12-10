

/** @type {import("next").NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Uploaded images carry a ?v= fingerprint so replaced files never show a cached old copy.
    localPatterns: [{ pathname: "/uploads/**" }],
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async redirects() {
    // Your editor lives at /keystatic. /admin is an easy-to-remember shortcut.
    return [
      { source: "/admin", destination: "/keystatic", permanent: false },
      { source: "/admin/:path*", destination: "/keystatic", permanent: false },
      // The pastel design is now the main page, so old /v3 links land there.
      { source: "/v3", destination: "/", permanent: false },
      // The petal opening preview now lives on the homepage.
      { source: "/opening", destination: "/", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/uploads/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default nextConfig;
