import type { NextConfig } from "next";

// The browser only ever talks to this app's own origin. Requests to /api/* are proxied to the
// Spring Boot backend, so the refresh-token cookie (SameSite=Strict) is first-party and no CORS
// configuration is needed on the backend.
const API_URL = process.env.API_URL ?? "http://localhost:8080";

const nextConfig: NextConfig = {
  // Stops `next dev` from generating an AGENTS.md in the project
  agentRules: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
};

export default nextConfig;
