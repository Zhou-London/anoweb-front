import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Produces .next/standalone for a minimal Docker runtime image.
  output: "standalone",
  images: {
    // Uploaded images are served by Caddy at /image/*; the Next server cannot
    // reach that path on itself, so skip the optimizer and let Caddy do its job.
    unoptimized: true,
  },
  // In production Caddy routes /api and /image before requests reach Next;
  // these rewrites make `next dev` (and a Caddy-less deployment) work the same.
  async rewrites() {
    const backend = process.env.API_INTERNAL_ORIGIN ?? "http://127.0.0.1:8080";
    return [
      { source: "/api/:path*", destination: `${backend}/api/:path*` },
      { source: "/image/:path*", destination: `${backend}/image/:path*` },
    ];
  },
};

export default nextConfig;
