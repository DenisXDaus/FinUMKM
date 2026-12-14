/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  distDir: process.env.NEXT_BUILD_CHECK === "1" ? ".next-check" : ".next",
};

export default nextConfig;
