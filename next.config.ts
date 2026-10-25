import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The dev-only route badge sat on top of the player's buttons. Hidden; real errors still show.
  devIndicators: false,
};

export default nextConfig;
