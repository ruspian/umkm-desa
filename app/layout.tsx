import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/app/globals.css";
import AuthProvider from "@/providers/authProvider";
import { Toaster } from "sonner";
import Theme from "@/providers/themeProvider";
import { SITE_NAME } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: SITE_NAME,
  description:
    "Web UMKM yang dibangun untuk membantu para pelaku UMKM yang ada didesa untuk memasarkan produknya",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          <Theme attribute="class" defaultTheme="system" enableSystem>
            {children}
            <Toaster position="top-center" richColors closeButton />
          </Theme>
        </AuthProvider>
      </body>
    </html>
  );
}
