/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  distDir: process.env.NEXT_BUILD_CHECK === "1" ? ".next-check" : ".next",
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "recharts",
      "framer-motion",
      "three",
      "gsap",
    ],
  },
};

export default nextConfig;
