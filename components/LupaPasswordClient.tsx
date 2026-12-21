"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSite } from "@/providers/siteProvider";
import { buildWaLink } from "@/lib/wa";

// Tidak ada email otomatis: user minta link reset ke admin lewat WhatsApp,
// admin membuatkan link dari menu Pengguna lalu mengirimnya balik.
const LupaPasswordClient = () => {
  const { siteName, adminWa } = useSite();
  const [email, setEmail] = useState("");

  const message = `Halo Admin ${siteName}, saya lupa password. Mohon dikirimkan link reset password.${
    email.trim() ? ` Email akun saya: ${email.trim()}` : ""
  }`;

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-16 bg-gray-50 dark:bg-gray-950">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 flex flex-col gap-6">
        <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-gray-100">
          Lupa Password
        </h1>

        <p className="text-sm text-center text-gray-500 dark:text-gray-300">
          Hubungi admin {siteName} lewat WhatsApp. Admin akan mengirim link
          untuk membuat password baru. Link berlaku 1 jam dan hanya bisa dipakai
          sekali.
        </p>

        <div>
          <Label htmlFor="email">Email akun kamu</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {adminWa ? (
          <a
            href={buildWaLink(adminWa, message)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold transition-colors"
          >
            <MessageCircle size={18} /> Hubungi Admin via WhatsApp
          </a>
        ) : (
          <p className="text-sm text-center text-gray-500">
            Kontak admin belum diatur. Silakan hubungi admin secara langsung.
          </p>
        )}

        <Link
          href="/login"
          className="text-center text-sm text-orange-500 hover:underline"
        >
          Kembali ke halaman login
        </Link>
      </div>
    </main>
  );
};

export default LupaPasswordClient;
