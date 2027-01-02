import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import "@/app/globals.css";
import AuthProvider from "@/providers/authProvider";
import { Toaster } from "sonner";
import RevealObserver from "@/components/motion/RevealObserver";
import MobilePullToRefresh from "@/components/MobilePullToRefresh";
import { SiteProvider } from "@/providers/siteProvider";
import { getSiteSettings } from "@/lib/site-settings";
import { getBaseUrl } from "@/lib/base-url";

// Judul: Bricolage Grotesque (karakter kuat, tidak seragam). Isi: Plus Jakarta Sans,
// dirancang di Indonesia dan nyaman dibaca di layar HP.
const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const body = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

// Warna bilah status browser dan aplikasi Android
export const viewport: Viewport = {
  themeColor: "#f28c28",
};

export const generateMetadata = async (): Promise<Metadata> => {
  const { siteName, slogan } = await getSiteSettings();

  const description =
    slogan ||
    "Marketplace UMKM: temukan produk usaha lokal dan pesan langsung lewat WhatsApp.";

  return {
    metadataBase: new URL(getBaseUrl()),
    title: siteName,
    description,
    openGraph: {
      siteName,
      title: siteName,
      description,
      locale: "id_ID",
      type: "website",
    },
  };
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html lang="id" style={{ colorScheme: "light" }}>
      <body
        className={`${display.variable} ${body.variable} font-sans antialiased`}
      >
        <AuthProvider>
          <SiteProvider value={settings}>
            {children}
            <MobilePullToRefresh />
            <RevealObserver />
            <Toaster position="top-center" richColors closeButton theme="light" />
          </SiteProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
