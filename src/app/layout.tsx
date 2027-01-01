import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import "@/styles/globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { AuthProvider } from "@/context/AuthContext";
import { SimulatedSessionProvider } from "@/context/SimulatedSessionContext";
import { UiScaleProvider } from "@/context/UiScaleContext";

const UI_SCALE_INIT_SCRIPT = `(function(){try{var v=localStorage.getItem('sgrai_ui_scale');var valid={'0.9':1,'1':1,'1.1':1,'1.25':1,'1.4':1};var s=valid[v]?v:'1';document.documentElement.style.setProperty('--ui-scale',s);document.documentElement.dataset.uiScale=s;}catch(e){document.documentElement.style.setProperty('--ui-scale','1');document.documentElement.dataset.uiScale='1';}})();`;

/**
 * Noto Sans y Plus Jakarta Sans auto-alojadas (next/font/local).
 * Evita la descarga de Google Fonts durante el build en CI/Docker, que provoca el
 * error "An error occurred in next/font" cuando no hay salida a Internet.
 */
const plusJakartaSans = localFont({
  src: [
    {
      path: "../fonts/plus-jakarta-sans/PlusJakartaSans-Latin-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/plus-jakarta-sans/PlusJakartaSans-Latin-500.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../fonts/plus-jakarta-sans/PlusJakartaSans-Latin-600.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../fonts/plus-jakarta-sans/PlusJakartaSans-Latin-700.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "../fonts/plus-jakarta-sans/PlusJakartaSans-Latin-800.woff2",
      weight: "800",
      style: "normal",
    },
  ],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
  fallback: ["system-ui", "arial", "sans-serif"],
});

const notoSans = localFont({
  src: [
    {
      path: "../fonts/noto-sans/NotoSans-Latin-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/noto-sans/NotoSans-Latin-500.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../fonts/noto-sans/NotoSans-Latin-600.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../fonts/noto-sans/NotoSans-Latin-700.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "../fonts/noto-sans/NotoSans-Latin-800.woff2",
      weight: "800",
      style: "normal",
    },
  ],
  variable: "--font-noto-sans",
  display: "swap",
  fallback: ["system-ui", "arial", "sans-serif"],
});

export const viewport: Viewport = {
  themeColor: "#3B3C43",
};

export const metadata: Metadata = {
  title: "SGRAI — Municipalidad de Valdivia",
  description:
    "Sistema de Gestión de Recursos para Atención de Incidentes, Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      {
        rel: "icon",
        type: "image/png",
        sizes: "192x192",
        url: "/android-chrome-192x192.png",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "512x512",
        url: "/android-chrome-512x512.png",
      },
    ],
  },
  manifest: "/site.webmanifest",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html
      lang="es"
      className={`${notoSans.variable} ${plusJakartaSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: UI_SCALE_INIT_SCRIPT }} />
      </head>
      <body className={notoSans.className}>
        <UiScaleProvider>
          <AuthProvider>
            <SimulatedSessionProvider>
              <ToastProvider>{children}</ToastProvider>
            </SimulatedSessionProvider>
          </AuthProvider>
        </UiScaleProvider>
      </body>
    </html>
  );
}
