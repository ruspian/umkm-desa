import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/app/globals.css";
import AuthProvider from "@/providers/authProvider";
import { Toaster } from "sonner";
import Theme from "@/providers/themeProvider";
import { SiteProvider } from "@/providers/siteProvider";
import { getSiteSettings } from "@/lib/site-settings";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const generateMetadata = async (): Promise<Metadata> => {
  const { siteName, slogan } = await getSiteSettings();

  return {
    title: siteName,
    description:
      slogan ||
      "Web UMKM yang dibangun untuk membantu para pelaku UMKM yang ada didesa untuk memasarkan produknya",
  };
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          <SiteProvider value={settings}>
            <Theme attribute="class" defaultTheme="system" enableSystem>
              {children}
              <Toaster position="top-center" richColors closeButton />
            </Theme>
          </SiteProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
