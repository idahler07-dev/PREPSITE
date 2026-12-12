import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { MOVED_PATHS } from "./src/config/navigation";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  serverExternalPackages: ["exceljs", "pdfjs-dist", "@napi-rs/canvas", "pg-boss"],
  // pdf.js loads fonts, character maps and image decoders from these folders at runtime.
  // Real paths inside pnpm's store: Vercel rejects files traced through the node_modules/pdfjs-dist symlink.
  outputFileTracingIncludes: {
    "/**": ["./node_modules/.pnpm/pdfjs-dist@6.*/node_modules/pdfjs-dist/{standard_fonts,cmaps,wasm}/**"],
  },
  experimental: {
    serverActions: { bodySizeLimit: "8mb" },
  },
  // SAT pages moved under /sat and billing under /settings (Dec 2026): old links and bookmarks keep working.
  async redirects() {
    return MOVED_PATHS.map(({ from, to, exact }) =>
      exact ? { source: from, destination: to, permanent: false } : { source: `${from}/:path*`, destination: `${to}/:path*`, permanent: false },
    );
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The service worker must always be fresh so updates reach installed apps.
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
};

export default withNextIntl(nextConfig);
