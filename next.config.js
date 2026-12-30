/** @type {import('next').NextConfig} */
const nextConfig = {
  // reactStrictMode intentionally disabled: both react-leaflet and raw
  // Three.js render loops break under StrictMode's dev-only double-invoke
  // (Leaflet: "Map container is already initialized"; Three.js: renderer
  // attaches twice to the same canvas). This is a known limitation of
  // these libraries against React 18 StrictMode — not a code bug.
  reactStrictMode: false,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  webpack: (config) => {
    config.resolve.fallback = { ...config.resolve.fallback, fs: false };
    return config;
  },
};

module.exports = nextConfig;
