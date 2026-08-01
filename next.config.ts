import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sanity Studio ships some packages that need transpiling under Next's
  // build pipeline when embedded directly into the app (the /studio route).
  transpilePackages: ["sanity", "next-sanity"],
};

export default nextConfig;
