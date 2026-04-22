import type { Config } from "next";

const config: Config = {
  reactStrictMode: true,
  swcMinify: true,
  pageExtensions: ["ts", "tsx"],
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  images: {
    domains: ["localhost", "api.example.com"],
  },
  rewrites: async () => {
    return {
      fallback: [
        {
          source: "/api/:path*",
          destination: "http://localhost:3001/api/:path*",
        },
      ],
    };
  },
};

export default config;
