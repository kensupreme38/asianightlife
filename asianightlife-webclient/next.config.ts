import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  // Performance optimizations
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "framer-motion",
      "@radix-ui/react-icons",
      "@radix-ui/react-accordion",
      "@radix-ui/react-alert-dialog",
      "@radix-ui/react-aspect-ratio",
      "@radix-ui/react-avatar",
      "@radix-ui/react-checkbox",
      "@radix-ui/react-collapsible",
      "@radix-ui/react-context-menu",
      "@radix-ui/react-dialog",
      "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-hover-card",
      "@radix-ui/react-label",
      "@radix-ui/react-menubar",
      "@radix-ui/react-navigation-menu",
      "@radix-ui/react-popover",
      "@radix-ui/react-popper",
      "@radix-ui/react-progress",
      "@radix-ui/react-radio-group",
      "@radix-ui/react-scroll-area",
      "@radix-ui/react-select",
      "@radix-ui/react-separator",
      "@radix-ui/react-slider",
      "@radix-ui/react-slot",
      "@radix-ui/react-switch",
      "@radix-ui/react-tabs",
      "@radix-ui/react-toast",
      "@radix-ui/react-toggle",
      "@radix-ui/react-toggle-group",
      "@radix-ui/react-tooltip"
    ],
  },
  // Headers for CORS, security, and SEO
  async headers() {
    return await Promise.resolve([
      {
        source: "/(.*)",
        headers: [
          {
            key: "Cross-Origin-Embedder-Policy",
            value: "unsafe-none",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
          // Security headers for SEO and security
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self)",
          },
          ...(process.env.STAGING_NOINDEX === "true"
            ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
            : []),
        ],
      },
      // Cache static assets
      {
        source: "/:path*\\.(ico|jpg|jpeg|png|gif|webp|svg|woff|woff2|ttf|eot)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ]);
  },
  // Compiler optimizations
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  // Performance optimizations for Core Web Vitals
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.asianightlife.sg" }],
        destination: "https://asianightlife.sg/:path*",
        permanent: true,
      },
      // Duplicate venue pages redirect to the retained original venue.
      {
        source: "/hanoi/m-village-hotel-kim-ma-2",
        destination: "/hanoi/m-village-hotel-kim-ma",
        permanent: true,
      },
      {
        source: "/:locale(vi|zh|id|ja|ko|ru|th)/hanoi/m-village-hotel-kim-ma-2",
        destination: "/:locale/hanoi/m-village-hotel-kim-ma",
        permanent: true,
      },
      {
        source: "/en/hanoi/m-village-hotel-kim-ma-2",
        destination: "/hanoi/m-village-hotel-kim-ma",
        permanent: true,
      },
      {
        source: "/venue/m-village-hotel-kim-ma-2",
        destination: "/hanoi/m-village-hotel-kim-ma",
        permanent: true,
      },
      {
        source: "/:locale(vi|zh|id|ja|ko|ru|th)/venue/m-village-hotel-kim-ma-2",
        destination: "/hanoi/m-village-hotel-kim-ma",
        permanent: true,
      },
      {
        source: "/en/venue/m-village-hotel-kim-ma-2",
        destination: "/hanoi/m-village-hotel-kim-ma",
        permanent: true,
      },
      {
        source: "/ho-chi-minh-city/1127-ktv-2",
        destination: "/ho-chi-minh-city/1127-ktv",
        permanent: true,
      },
      {
        source: "/:locale(vi|zh|id|ja|ko|ru|th)/ho-chi-minh-city/1127-ktv-2",
        destination: "/:locale/ho-chi-minh-city/1127-ktv",
        permanent: true,
      },
      {
        source: "/en/ho-chi-minh-city/1127-ktv-2",
        destination: "/ho-chi-minh-city/1127-ktv",
        permanent: true,
      },
      {
        source: "/venue/1127-ktv-2",
        destination: "/ho-chi-minh-city/1127-ktv",
        permanent: true,
      },
      {
        source: "/:locale(vi|zh|id|ja|ko|ru|th)/venue/1127-ktv-2",
        destination: "/ho-chi-minh-city/1127-ktv",
        permanent: true,
      },
      {
        source: "/en/venue/1127-ktv-2",
        destination: "/ho-chi-minh-city/1127-ktv",
        permanent: true,
      },
      {
        source: "/en",
        destination: "/",
        permanent: true,
      },
      {
        source: "/en/:path*",
        destination: "/:path*",
        permanent: true,
      },
      {
        source: "/singapore/nagaworld",
        destination: "/phnom-penh/nagaworld",
        permanent: true,
      },
      {
        source: "/:locale(vi|zh|id|ja|ko|ru|th)/singapore/nagaworld",
        destination: "/:locale/phnom-penh/nagaworld",
        permanent: true,
      },
      {
        source: "/singapore/qui-barlounge",
        destination: "/ho-chi-minh-city/qui-barlounge",
        permanent: true,
      },
      {
        source: "/:locale(vi|zh|id|ja|ko|ru|th)/singapore/qui-barlounge",
        destination: "/:locale/ho-chi-minh-city/qui-barlounge",
        permanent: true,
      },
      {
        source: "/singapore/neighborhood-sgn",
        destination: "/ho-chi-minh-city/neighborhood-sgn",
        permanent: true,
      },
      {
        source: "/:locale(vi|zh|id|ja|ko|ru|th)/singapore/neighborhood-sgn",
        destination: "/:locale/ho-chi-minh-city/neighborhood-sgn",
        permanent: true,
      },
      {
        source: "/singapore/lolla",
        destination: "/ho-chi-minh-city/lolla",
        permanent: true,
      },
      {
        source: "/:locale(vi|zh|id|ja|ko|ru|th)/singapore/lolla",
        destination: "/:locale/ho-chi-minh-city/lolla",
        permanent: true,
      },
      {
        source: "/singapore/zion-sky-lounge-dining",
        destination: "/ho-chi-minh-city/zion-sky-lounge-dining",
        permanent: true,
      },
      {
        source: "/:locale(vi|zh|id|ja|ko|ru|th)/singapore/zion-sky-lounge-dining",
        destination: "/:locale/ho-chi-minh-city/zion-sky-lounge-dining",
        permanent: true,
      },
      {
        source: "/singapore/loco-complex",
        destination: "/ho-chi-minh-city/loco-complex",
        permanent: true,
      },
      {
        source: "/:locale(vi|zh|id|ja|ko|ru|th)/singapore/loco-complex",
        destination: "/:locale/ho-chi-minh-city/loco-complex",
        permanent: true,
      },
      {
        source: "/singapore/bodega-saigon-2-thi-sach",
        destination: "/ho-chi-minh-city/bodega-saigon-2-thi-sach",
        permanent: true,
      },
      {
        source: "/:locale(vi|zh|id|ja|ko|ru|th)/singapore/bodega-saigon-2-thi-sach",
        destination: "/:locale/ho-chi-minh-city/bodega-saigon-2-thi-sach",
        permanent: true,
      },
      {
        source: "/singapore/bam-bam",
        destination: "/ho-chi-minh-city/bam-bam",
        permanent: true,
      },
      {
        source: "/:locale(vi|zh|id|ja|ko|ru|th)/singapore/bam-bam",
        destination: "/:locale/ho-chi-minh-city/bam-bam",
        permanent: true,
      },
      {
        source: "/singapore/a-good-bar",
        destination: "/ho-chi-minh-city/a-good-bar",
        permanent: true,
      },
      {
        source: "/:locale(vi|zh|id|ja|ko|ru|th)/singapore/a-good-bar",
        destination: "/:locale/ho-chi-minh-city/a-good-bar",
        permanent: true,
      },
    ];
  },
  reactStrictMode: true,
  // Bundle optimization
  webpack: (config, { dev, isServer }) => {
    // Optimize bundle size
    if (!dev && !isServer) {
      // Enable tree shaking
      config.optimization.usedExports = true;
      config.optimization.sideEffects = false;
      
      config.optimization.splitChunks = {
        chunks: "all",
        minSize: 20000,
        maxSize: 244000,
        cacheGroups: {
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: "vendors",
            chunks: "all",
            priority: 10,
          },
          radix: {
            test: /[\\/]node_modules[\\/]@radix-ui[\\/]/,
            name: "radix-ui",
            chunks: "all",
            priority: 20,
          },
          lucide: {
            test: /[\\/]node_modules[\\/]lucide-react[\\/]/,
            name: "lucide",
            chunks: "all",
            priority: 20,
          },
          framerMotion: {
            test: /[\\/]node_modules[\\/]framer-motion[\\/]/,
            name: "framer-motion",
            chunks: "async", // Lazy load framer-motion
            priority: 15,
          },
          recharts: {
            test: /[\\/]node_modules[\\/]recharts[\\/]/,
            name: "recharts",
            chunks: "async", // Lazy load recharts
            priority: 15,
          },
          common: {
            name: "common",
            minChunks: 2,
            chunks: "all",
            enforce: true,
            priority: 5,
          },
        },
      };
    }
    return config;
  },
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [640, 828, 1080, 1600],
    imageSizes: [640],
    formats: ["image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "flagcdn.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "nightlifeasia.wiki",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "drive.google.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "chiongbuddy.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "theme.hstatic.net",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "file.hstatic.net",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "product.hstatic.net",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "matrixkaraoke.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "9club.vn",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.hstatic.net",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "hcmc-ktv.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "lh7-rt.googleusercontent.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn-icons-png.flaticon.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "img.icons8.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "mvillage.vn",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "img.mvillage.vn",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn-v2.mvillage.vn",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "img.uaktravel.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "scontent.fvca1-1.fna.fbcdn.net",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "scontent.fvca1-2.fna.fbcdn.net",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "scontent.fvca1-3.fna.fbcdn.net",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "scontent.fvca1-4.fna.fbcdn.net",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "scontent.fsgn5-15.fna.fbcdn.net",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "pasgo.vn",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "dynamic-media-cdn.tripadvisor.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "chillvietnam.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "img.quilounge.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "bizweb.dktcdn.net",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "viethouzz.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "static.riviu.co",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "dulichgiaitri.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "topgo.vn",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "blogger.googleusercontent.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "attachment.momocdn.net",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "mpkaqnmgytneercsqqyu.storage.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "mpkaqnmgytneercsqqyu.storage.supabase.co",
        port: "",
        pathname: "/storage/v1/s3/**",
      },
      {
        protocol: "https",
        hostname: "**.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "app.edm-addicts.com",
        port: "",
        pathname: "/**",
      }
    ],
  },
};

export default withNextIntl(nextConfig);
