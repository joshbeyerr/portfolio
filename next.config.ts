import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    /* Lets a card's logo and title glide to the page it opens. See components/travel.tsx. */
    viewTransition: true,
  },
};

export default nextConfig;
