import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    // Multiple root layouts (V1 at `/`, V2 under `/v2`) need a global 404
    // that owns its own HTML document. See src/app/global-not-found.tsx.
    globalNotFound: true,
  },
  async redirects() {
    return [
      // The V2 advisory brief moved under /v2; keep old links working.
      { source: "/advisor", destination: "/v2/advisor", permanent: true },
      { source: "/advisor/:path*", destination: "/v2/advisor/:path*", permanent: true },
      // V1 is the landing page now.
      { source: "/v1", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
