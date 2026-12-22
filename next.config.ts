import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Content Security Policy. Pages are prerendered (static), so a per-request nonce is not possible and
 * Next.js needs 'unsafe-inline' for its own bootstrap scripts and for styles. Everything else is locked to
 * this site: no other script hosts, no framing, no foreign form targets. 'unsafe-eval' is development only.
 * Image hosts mirror images.remotePatterns below (temporary hotlinks, remove with them).
 * Add a host here BEFORE using it (analytics, email widget, map embed), or the browser will block it.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://supremefacility.com https://images.unsplash.com",
  "frame-src 'self' https://www.linkedin.com",
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Browsers only honour HSTS over HTTPS, so this is inert on http://localhost. No "preload": that is a
  // long-lived commitment to decide once the production domain and every subdomain are confirmed HTTPS.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

/**
 * The live WordPress site serves blog posts at the root (/monsoon-proofing-commercial-spaces/). The new site
 * serves them under /blogs/. Permanent (301) redirects keep Google's ranking and any bookmarks or backlinks.
 * Add every other old URL that moved here when the full list is available.
 */
const blogRedirects: [oldSlug: string, newSlug: string][] = [
  ["a-moment-of-pride-for-the-supreme-family", "a-moment-of-pride-for-the-supreme-family"],
  ["the-unseen-impact-of-soft-services-on-workplace-experience", "the-unseen-impact-of-soft-services-on-workplace-experience"],
  ["the-importance-of-landscaping-in-facility-management", "the-importance-of-landscaping-in-facility-management"],
  ["how-soft-services-define-the-guest-experience-in-modern-hospitality", "how-soft-services-define-the-guest-experience-in-modern-hospitality"],
  ["the-human-touch-in-hospitality-why-trained-professionals-matter", "the-human-touch-in-hospitality-why-trained-professionals-matter"],
  ["the-future-of-technology-in-facility-management-in-manufacturing-industry", "the-future-of-technology-in-facility-management-in-manufacturing-industry"],
  ["why-on-demand-facility-services-are-non-negotiable-in-a-crisis", "why-on-demand-facility-services-are-non-negotiable-in-a-crisis"],
  ["monsoon-proofing-commercial-spaces", "monsoon-proofing-commercial-spaces"],
  ["the-role-of-preventive-maintenance-in-avoiding-costly-downtime", "the-role-of-preventive-maintenance-in-avoiding-costly-downtime"],
  [
    "sustainable-facility-management-in-manufacturing-how-supreme-drives-eco-friendly-operations",
    "sustainable-facility-management-in-manufacturing",
  ],
];

const nextConfig: NextConfig = {
  // Live WordPress site uses trailing slashes (/about-us/, /investor/). Keep them so old URLs keep working.
  trailingSlash: true,
  poweredByHeader: false,
  experimental: {
    // Resume uploads travel through a server action. Vercel itself rejects bodies over 4.5 MB, so 5 MB is the ceiling.
    serverActions: { bodySizeLimit: "5mb" },
    // Set by `next upgrade --agent=security`: keeps the build reminding about security advisories.
    agentUpgrade: "security",
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // TEMPORARY: company images hotlinked from the live site. Move into /public before launch.
      { protocol: "https", hostname: "supremefacility.com", pathname: "/wp-content/uploads/**" },
      // TEMPORARY: stock placeholders. Replace with company-owned photography.
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  async redirects() {
    return blogRedirects.map(([oldSlug, newSlug]) => ({
      source: `/${oldSlug}`,
      destination: `/blogs/${newSlug}/`,
      permanent: true,
    }));
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });





// import type { NextConfig } from "next";

// const nextConfig: NextConfig = {
//   /* config options here */
//   cacheComponents: true,
//   partialPrefetching: true,
//   turbopack: {
//     rules: {
//       "*.css": {
//         loaders: ["@tailwindcss/turbopack"],
//         as: "*.css",
//       },
//     },
//   },
// };

// export default nextConfig;
