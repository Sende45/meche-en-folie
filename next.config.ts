
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Autorise l'envoi de photos depuis l'espace gérante
  experimental: {
    serverActions: {
      bodySizeLimit: "50mb",
    },
  },

  // Configuration et optimisation des images
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },

  // Compression des réponses HTTP
  compress: true,

  // Masquer l'en-tête X-Powered-By
  poweredByHeader: false,
};

export default nextConfig;
