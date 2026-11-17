import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/products/:slug*",
        destination: "/shop",
        permanent: true,
      },
      {
        source: "/materials-information",
        destination: "/material-engineering",
        permanent: true,
      },
      {
        source: "/zubair",
        destination: "/pricing-dashboard",
        permanent: true,
      },
      {
        source: "/zubair/:path*",
        destination: "/pricing-dashboard/:path*",
        permanent: true,
      },
      {
        source: "/Zubair",
        destination: "/pricing-dashboard",
        permanent: true,
      },
      {
        source: "/Zubair/:path*",
        destination: "/pricing-dashboard/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
