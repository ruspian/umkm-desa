import type { Metadata } from "next";
import LupaPasswordClient from "@/components/LupaPasswordClient";
import { isMailConfigured } from "@/lib/mail";

export const metadata: Metadata = {
  title: "Lupa Password",
  robots: { index: false },
};

// Pengaturan SMTP baru terbaca saat server berjalan (di Docker, .env tidak ada
// saat build). Tanpa ini halaman dibekukan saat build dengan email "mati".
export const dynamic = "force-dynamic";

const LupaPasswordPage = () => (
  <LupaPasswordClient mailEnabled={isMailConfigured()} />
);

export default LupaPasswordPage;
