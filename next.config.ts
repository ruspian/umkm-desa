import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

// Host gambar yang diizinkan. Samakan dengan lib/image-hosts.ts.
const IMAGE_HOSTS = ["images.unsplash.com", "ui-avatars.com", "res.cloudinary.com"];

// Satu header CSP saja. Dua header dengan nama sama membuat salah satunya
// menimpa yang lain, atau keduanya berlaku bersamaan dan saling memblokir.
const contentSecurityPolicy = [
  "default-src 'self'",
  // Next.js memakai skrip inline; 'unsafe-eval' hanya dibutuhkan saat dev
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${IMAGE_HOSTS.map((h) => `https://${h}`).join(" ")}`,
  "font-src 'self' data:",
  "connect-src 'self' https://api.cloudinary.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

// Domain publik dari AUTH_URL. Saat lalu lintas dialihkan ke Vercel lewat
// Cloudflare Worker (workers/failover), Vercel menerima permintaan di alamat
// vercel.app sementara browser mengirim Origin domain publik. Tanpa daftar ini,
// Next.js menolak Server Action (login, pesan, dan lain-lain). Nilai dibaca
// saat build, jadi AUTH_URL harus sudah terisi sebelum deploy.
const publicHost = (() => {
  try {
    return process.env.AUTH_URL ? new URL(process.env.AUTH_URL).host : "";
  } catch {
    return "";
  }
})();

const nextConfig: NextConfig = {
  ...(publicHost
    ? { experimental: { serverActions: { allowedOrigins: [publicHost] } } }
    : {}),
  // Hanya untuk image Docker (server sendiri). Di Vercel dibiarkan default.
  ...(process.env.DOCKER_BUILD === "1" ? { output: "standalone" as const } : {}),
  poweredByHeader: false,
  images: {
    remotePatterns: IMAGE_HOSTS.map((hostname) => ({
      protocol: "https" as const,
      hostname,
    })),
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" }, // Cegah web kamu di-embed di iframe orang lain
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          ...(isProd
            ? [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=31536000; includeSubDomains",
                },
              ]
            : []),
        ],
      },
    ];
  },
};

export default nextConfig;
