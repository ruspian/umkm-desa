import type { Metadata } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import "@/app/globals.css";
import AuthProvider from "@/providers/authProvider";
import { Toaster } from "sonner";
import Theme from "@/providers/themeProvider";
import { SiteProvider } from "@/providers/siteProvider";
import { getSiteSettings } from "@/lib/site-settings";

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
        className={`${display.variable} ${body.variable} font-sans antialiased`}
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
