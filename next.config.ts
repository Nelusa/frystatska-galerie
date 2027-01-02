import { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        port: "",
        pathname: "/images/**",
      },
    ],
  },
  // A short address for the admin. Temporary, so browsers keep asking and it can move later.
  redirects: async () => [
    { source: "/sprava", destination: "https://frystatska-galerie.sanity.studio", permanent: false },
  ],
  rewrites: async () => {
    return {
      beforeFiles: [
        {
          source: "/darkove-predmety/:path*",
          destination: "/gifts/:path*"
        },
        {
          source: "/keramika/:path*",
          destination: "/ceramics/:path*"
        },
        {
          source: "/sklo/:path*",
          destination: "/glass/:path*"
        },
        {
          source: "/obrazy/:path*",
          destination: "/artworks/:path*"
        },
        {
          source: "/kontakt/:path*",
          destination: "/contact/:path*"
        },
        {
          source: "/o-nas/:path*",
          destination: "/about/:path*"
        },
        {
          source: "/moje-stena",
          destination: "/wall"
        },
        {
          source: "/fotky/:path*",
          destination: "/photos/:path*"
        }
      ],
      afterFiles: [],
      fallback: []
    }
  }
};

export default nextConfig;
