import SidebarToko from "@/components/SidebarToko";
import { auth } from "@/lib/auth";
import { getWebConfig } from "@/lib/config";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  PackagePlus,
  Store,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";

export default async function PenjualLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const isAdmin = session.user.role === "ADMIN";
  if (session.user.role !== "PENJUAL" && !isAdmin) redirect("/");

  // saat maintenance, hanya admin yang boleh masuk
  const { isMaintenance } = await getWebConfig();
  if (isMaintenance && !isAdmin) redirect("/maintenance");

  const menuItems = [
    {
      name: "Statistik Toko",
      icon: <LayoutDashboard size={22} />,
      href: "/toko",
    },
    {
      name: "Upload Produk",
      icon: <PackagePlus size={22} />,
      href: "/toko/produk-saya/tambah",
    },
    {
      name: "Produk Saya",
      icon: <ShoppingBag size={22} />,
      href: "/toko/produk-saya",
    },
    {
      name: "Profil UMKM",
      icon: <Store size={22} />,
      href: "/toko/profile",
    },
    {
      name: "Orderan",
      icon: <ShoppingCart size={22} />,
      href: "/toko/order",
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-black">
      <SidebarToko menuItems={menuItems} />

      <main className="flex-1 ml-0 lg:ml-72 w-full min-h-screen transition-all duration-300">
        <div className="p-4 md:p-8 lg:p-10 pt-28 lg:pt-10">{children}</div>
      </main>
    </div>
  );
}
