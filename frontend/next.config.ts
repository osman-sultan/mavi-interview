import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      new URL("https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/**"),
    ],
  },
  // The browser only talks to Next. FastAPI sits behind /api, so no CORS setup.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://127.0.0.1:8000/api/:path*",
      },
    ]
  },
}

export default nextConfig
