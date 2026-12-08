import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Startartiklerne læses fra disk som fallback, når databasen ikke er sat op
  outputFileTracingIncludes: { "/**": ["./content/blog/**/*"] },
};

export default nextConfig;
