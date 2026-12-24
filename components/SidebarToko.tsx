"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useSite } from "@/providers/siteProvider";
import { buildWaLink } from "@/lib/wa";
import PanelSidebar, { type PanelMenuItem } from "@/components/PanelSidebar";

const SidebarToko = ({ menuItems }: { menuItems: PanelMenuItem[] }) => {
  const { siteName, adminWa } = useSite();
  const router = useRouter();

  // Penjual sering pindah ke WhatsApp lalu kembali: segarkan angka pesanan
  // baru setiap kali halaman ini terlihat lagi (paling cepat tiap 30 detik).
  useEffect(() => {
    let last = Date.now();

    const refreshWhenVisible = () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - last < 30_000) return;
      last = Date.now();
      router.refresh();
    };

    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () =>
      document.removeEventListener("visibilitychange", refreshWhenVisible);
  }, [router]);

  const handleClickHubungi = () => {
    if (!adminWa) {
      toast.error("Kontak admin belum diatur.");
      return;
    }
    window.open(
      buildWaLink(
        adminWa,
        `Halo Admin ${siteName}, saya seller ingin bertanya...`,
      ),
      "_blank",
    );
  };

  return (
    <PanelSidebar
      label="Pusat penjual"
      items={menuItems}
      footer={
        <div className="pop-card rounded-2xl bg-brand-100 p-4">
          <p className="text-sm font-bold text-foreground">Butuh bantuan?</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Ada kendala dengan toko? Hubungi admin {siteName}.
          </p>
          <button
            type="button"
            onClick={handleClickHubungi}
            className="pop-btn mt-3 inline-flex items-center gap-2 rounded-full bg-brand-500 px-4 py-2 text-xs font-bold text-ink-fixed"
          >
            <MessageCircle size={14} /> Chat admin
          </button>
        </div>
      }
    />
  );
};

export default SidebarToko;
