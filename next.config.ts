import type { NextConfig } from "next";
const isDev = process.env.NODE_ENV === "development";
const cspFor = (ancestors: string) => [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://www.google-analytics.com https://challenges.cloudflare.com https://connect.facebook.net https://www.googleadservices.com https://googleads.g.doubleclick.net`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://www.google-analytics.com https://www.googletagmanager.com https://www.facebook.com https://*.doubleclick.net https://*.google.com",
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://www.facebook.com https://*.doubleclick.net https://*.google.com",
  "frame-src 'self' https://www.googletagmanager.com https://challenges.cloudflare.com https://td.doubleclick.net",
  "object-src 'none'", "base-uri 'self'", "form-action 'self' https://wa.me", `frame-ancestors ${ancestors}`,
].join("; ");
const config: NextConfig = {
  poweredByHeader: false,
  async headers() {
    const common = [
      { key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }, { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    ];
    return [
      { source: "/(admin|api)(.*)", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "no-store" }] },
      // the admin live-preview iframe may only be framed by our own admin page
      { source: "/admin/preview", headers: [{ key: "Content-Security-Policy", value: cspFor("'self'") }, { key: "X-Frame-Options", value: "SAMEORIGIN" }, ...common] },
      { source: "/((?!admin/preview).*)", headers: [{ key: "Content-Security-Policy", value: cspFor("'none'") }, { key: "X-Frame-Options", value: "DENY" }, ...common] },
    ];
  },
};
export default config;
