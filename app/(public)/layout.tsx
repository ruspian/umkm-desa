import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import BottomNav from "@/components/nav/BottomNav";
import { auth } from "@/lib/auth";
import { getWebConfig } from "@/lib/config";
import { redirect } from "next/navigation";
import VerifyEmailBanner from "@/components/auth/VerifyEmailBanner";
import { isMailConfigured } from "@/lib/mail";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [session, config] = await Promise.all([auth(), getWebConfig()]);

  // Mode maintenance dibaca dari pengaturan di database (bisa diubah admin
  // dari dashboard tanpa deploy ulang). Admin tetap bisa melihat situs.
  if (config.isMaintenance && session?.user.role !== "ADMIN") {
    redirect("/maintenance");
  }

  return (
    <>
      {session?.user &&
        session.user.role !== "ADMIN" &&
        !session.user.isEmailVerified &&
        isMailConfigured() && <VerifyEmailBanner />}
      <Navbar user={session?.user ?? null} />
      {children}
      <Footer />
      {/* Ruang di bawah footer supaya tab bar HP tidak menutupi baris terakhir */}
      <div
        aria-hidden="true"
        className="h-[calc(4.5rem+env(safe-area-inset-bottom,0px))] bg-ink-fixed md:hidden"
      />
      <BottomNav user={session?.user ?? null} />
    </>
  );
}
