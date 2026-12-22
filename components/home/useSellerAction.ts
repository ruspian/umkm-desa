"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { BecomeSeller } from "@/lib/action";
import { useSite } from "@/providers/siteProvider";
import { buildWaLink } from "@/lib/wa";
import type { NavbarUser } from "@/types/navbar";

// Satu tombol "jadi penjual" yang dipakai di beberapa tempat (hero, ajakan
// bergabung, halaman mitra): label dan aksinya menyesuaikan peran pengunjung.
export const useSellerAction = (user: NavbarUser | null) => {
  const { siteName, adminWa, isOpenSellerRegistration } = useSite();
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const onClick = () => {
    if (!user) {
      router.push("/login");
    } else if (user.role === "USER" && isOpenSellerRegistration) {
      // daftar mandiri: jadi penjual, lalu isi profil toko (menunggu verifikasi admin)
      if (busy) return;
      setBusy(true);

      BecomeSeller()
        .then((res) => {
          if (!res.success) {
            toast.error(res.message);
            setBusy(false);
            return;
          }

          toast.success(res.message);
          // muat ulang penuh agar sesi membaca role baru
          window.location.href = "/toko/profile";
        })
        .catch(() => {
          toast.error("Gagal mendaftar. Coba lagi.");
          setBusy(false);
        });
    } else if (user.role === "USER") {
      if (!adminWa) {
        toast.error("Kontak admin belum diatur. Coba lagi nanti.");
        return;
      }
      window.open(
        buildWaLink(
          adminWa,
          `Halo Admin ${siteName}, saya ${user.name} ingin mendaftar sebagai penjual. Mohon arahannya.`,
        ),
        "_blank",
      );
    } else if (user.role === "PENJUAL") {
      router.push("/toko");
    } else {
      router.push("/admin");
    }
  };

  const label =
    user?.role === "PENJUAL"
      ? "Buka toko saya"
      : user?.role === "ADMIN"
        ? "Buka dashboard"
        : "Daftar jadi penjual";

  return { label, busy, onClick };
};
