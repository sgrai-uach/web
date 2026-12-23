import type { NextConfig } from "next";
import os from "node:os";

function getLocalDevOrigins(): string[] {
  const origins = new Set<string>(["localhost", "127.0.0.1"]);
  try {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
      const netList = interfaces[name];
      if (netList) {
        for (const net of netList) {
          if (net.family === "IPv4" && !net.internal) {
            origins.add(net.address);
          }
        }
      }
    }
    const hostname = os.hostname();
    if (hostname) {
      origins.add(hostname);
      origins.add(`${hostname}.local`);
    }
  } catch {
    // Ignorar errores al enumerar interfaces de red
  }

  if (process.env.ALLOWED_DEV_ORIGINS) {
    for (const o of process.env.ALLOWED_DEV_ORIGINS.split(",")) {
      const trimmed = o.trim();
      if (trimmed) origins.add(trimmed);
    }
  }

  return Array.from(origins);
}

const apiBackendUrl =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4001";

const pwaTerrenoUrl =
  process.env.INTERNAL_PWA_URL ||
  process.env.NEXT_PUBLIC_PWA_URL ||
  "http://localhost:7001";

const extraConnectOrigins = (() => {
  const origins = new Set<string>();
  const apiRaw = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (apiRaw) {
    try {
      origins.add(new URL(apiRaw).origin);
    } catch {
      // Ignorar URL inválida
    }
  }
  const socketRaw = process.env.NEXT_PUBLIC_SOCKET_URL?.trim();
  if (socketRaw) {
    try {
      const u = new URL(socketRaw);
      const wsProto = u.protocol === "https:" ? "wss:" : "ws:";
      origins.add(u.origin);
      origins.add(`${wsProto}//${u.host}`);
    } catch {
      // Ignorar URL inválida
    }
  }
  return Array.from(origins).join(" ");
})();

const SECURITY_HEADERS = [
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://*.tile.openstreetmap.org https://*.basemaps.cartocdn.com",
      "media-src 'self' blob:",
      `connect-src 'self' ws: wss: https://*.tile.openstreetmap.org${extraConnectOrigins ? ` ${extraConnectOrigins}` : ""}`,
      "font-src 'self' data:",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  agentRules: false,
  allowedDevOrigins: getLocalDevOrigins(),
  async headers() {
    return [
      {
        source: "/:path*",
        headers: SECURITY_HEADERS,
      },
      {
        source: "/terreno",
        headers: [
          {
            key: "Permissions-Policy",
            value: "camera=(self), microphone=(), geolocation=(self)",
          },
        ],
      },
      {
        source: "/terreno/:path*",
        headers: [
          {
            key: "Permissions-Policy",
            value: "camera=(self), microphone=(), geolocation=(self)",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiBackendUrl}/api/:path*`,
      },
      {
        source: "/uploads/:path*",
        destination: `${apiBackendUrl}/uploads/:path*`,
      },
      {
        source: "/terreno",
        destination: `${pwaTerrenoUrl}/terreno`,
      },
      {
        source: "/terreno/:path*",
        destination: `${pwaTerrenoUrl}/terreno/:path*`,
      },
    ];
  },
};

export default nextConfig;
