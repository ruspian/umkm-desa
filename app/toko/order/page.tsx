import { prisma } from "@/lib/prisma";
import { Package2 } from "lucide-react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import OrderList from "@/components/OrderList";
import { storedOrderItemsSchema } from "@/lib/zod";
import { OrderRow } from "@/types/order";
import { getBaseUrl } from "@/lib/base-url";
import { ORDER_EXPIRY_MS, orderExpiryCutoff } from "@/lib/order";
import { parseFulfillment } from "@/lib/fulfillment";

export default async function TokoOrderPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  // Ambil data toko si user
  const toko = await prisma.toko.findUnique({
    where: { userId: session.user.id },
  });

  if (!toko) redirect("/toko/profile");

  // Pesanan yang tidak diproses dalam 2 hari dibatalkan otomatis
  await prisma.order.updateMany({
    where: {
      tokoId: toko.id,
      status: "PENDING",
      createdAt: { lte: orderExpiryCutoff() },
    },
    data: { status: "CANCELLED" },
  });

  // Ambil semua order milik toko in
  const orders = await prisma.order.findMany({
    where: { tokoId: toko.id },
    orderBy: { createdAt: "desc" },
  });

  const rows: OrderRow[] = orders.map((order) => {
    const parsed = storedOrderItemsSchema.safeParse(order.items);

    return {
      id: order.id,
      status: order.status,
      totalPrice: order.totalPrice,
      createdAt: order.createdAt.toISOString(),
      expiresAt: new Date(order.createdAt.getTime() + ORDER_EXPIRY_MS).toISOString(),
      buyerName: order.buyerName,
      buyerWhatsapp: order.buyerWhatsapp,
      fulfillment: parseFulfillment(order.fulfillment),
      receivedAt: order.receivedAt?.toISOString() ?? null,
      receiveToken: order.receiveToken,
      items: parsed.success ? parsed.data : [],
    };
  });

  return (
    <main className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center gap-4 mb-10">
        <div className="p-4 bg-brand-100 text-brand-600 rounded-2xl">
          <Package2 size={32} />
        </div>
        <div>
          <h1 data-reveal className="font-display text-3xl font-bold">
            Manajemen Pesanan
          </h1>
          <p className="text-muted-foreground font-medium">
            Pesanan yang tidak diproses dalam 2 hari dibatalkan otomatis.
          </p>
        </div>
      </div>

      <OrderList
        initialOrders={rows}
        tokoName={toko.namaToko}
        baseUrl={getBaseUrl()}
      />
    </main>
  );
}
