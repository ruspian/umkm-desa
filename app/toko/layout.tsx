import SidebarToko from "@/components/SidebarToko";
import { auth } from "@/lib/auth";
import { getWebConfig } from "@/lib/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { orderExpiryCutoff } from "@/lib/order";
import {
  LayoutDashboard,
  PackagePlus,
  QrCode,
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

  // pesanan yang menunggu penjual (yang sudah lewat batas dibatalkan otomatis)
  const pendingOrders = await prisma.order.count({
    where: {
      toko: { userId: session.user.id },
      status: "PENDING",
      createdAt: { gt: orderExpiryCutoff() },
    },
  });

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
      badge: pendingOrders,
    },
    {
      name: "Kartu Promosi",
      icon: <QrCode size={22} />,
      href: "/toko/promosi",
    },
  ];

  return (
    <div className="flex min-h-screen bg-background">
      <SidebarToko menuItems={menuItems} />

      <main className="flex-1 ml-0 lg:ml-72 w-full min-h-screen">
        <div className="p-4 md:p-8 lg:p-10 pt-28 lg:pt-10">{children}</div>
      </main>
    </div>
  );
}
