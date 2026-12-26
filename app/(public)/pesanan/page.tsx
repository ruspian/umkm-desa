import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MessageCircle, PackageSearch } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { storedOrderItemsSchema } from "@/lib/zod";
import { buyerOrderStatus, orderCode, orderExpiryCutoff } from "@/lib/order";
import type { BuyerOrderStatus } from "@/lib/order";
import { buildWaLink } from "@/lib/wa";
import { formatCurrency } from "@/lib/formatRupiah";
import { confirmReceivedByBuyer } from "@/lib/action";
import { FULFILLMENT_LABEL } from "@/lib/fulfillment";
import ReceiveButton from "@/components/pesanan/ReceiveButton";

export const metadata: Metadata = {
  title: "Pesanan saya",
  robots: { index: false },
};

const MAX_ORDERS = 50;

const STATUS_VIEW: Record<BuyerOrderStatus, { label: string; className: string }> = {
  PENDING: {
    label: "Menunggu penjual",
    className: "bg-brand-100 text-brand-700",
  },
  COMPLETED: {
    label: "Dikonfirmasi penjual",
    className: "bg-emerald-100 text-emerald-700",
  },
  CANCELLED: { label: "Dibatalkan", className: "bg-cabai-100 text-cabai-600" },
  EXPIRED: {
    label: "Batal otomatis",
    className: "bg-cabai-100 text-cabai-600",
  },
};

const RECEIVED_VIEW = {
  label: "Diterima",
  className: "bg-emerald-100 text-emerald-700",
};

const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

export default async function PesananPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  // Pesanan menunggu lebih dari 2 hari dibatalkan otomatis, sama seperti di sisi penjual
  await prisma.order.updateMany({
    where: {
      buyerId: session.user.id,
      status: "PENDING",
      createdAt: { lte: orderExpiryCutoff() },
    },
    data: { status: "CANCELLED" },
  });

  const orders = await prisma.order.findMany({
    where: { buyerId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: MAX_ORDERS,
    include: {
      toko: { select: { namaToko: true, noWhatsapp: true, slug: true } },
    },
  });

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 md:py-14">
      <h1
        data-reveal
        className="font-display text-4xl font-extrabold tracking-tight"
      >
        Pesanan saya
      </h1>
      <p className="mt-2 text-muted-foreground">
        Pesanan yang kamu buat saat masuk ke akun tercatat di sini. Pesanan
        tanpa login tidak tersimpan, jadi simpan kode pesanannya dari chat
        WhatsApp.
      </p>

      {orders.length === 0 ? (
        <div className="pop-card mt-8 flex flex-col items-center gap-4 rounded-3xl bg-card p-10 text-center">
          <PackageSearch size={40} className="text-brand-700" />
          <p className="font-display text-xl font-extrabold">
            Belum ada pesanan
          </p>
          <Link
            href="/produk"
            className="pop-btn rounded-full bg-brand-500 px-6 py-3 font-bold text-ink-fixed"
          >
            Jelajah produk
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-5">
          {orders.map((order) => {
            const buyerStatus = buyerOrderStatus(order.status, order.createdAt);
            const status =
              buyerStatus === "COMPLETED" && order.receivedAt
                ? RECEIVED_VIEW
                : STATUS_VIEW[buyerStatus];
            const canConfirmReceived =
              buyerStatus === "COMPLETED" && !order.receivedAt;
            const confirmReceived = async () => {
              "use server";
              return confirmReceivedByBuyer(order.id);
            };
            const parsed = storedOrderItemsSchema.safeParse(order.items);
            const items = parsed.success ? parsed.data : [];
            const code = orderCode(order.id);

            return (
              <li
                key={order.id}
                data-reveal
                className="pop-card rounded-3xl bg-card p-5 md:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-extrabold">
                      {code}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${status.className}`}
                  >
                    {status.label}
                  </span>
                </div>

                <Link
                  href={`/seller/${order.toko.slug}`}
                  className="mt-3 inline-block font-bold underline decoration-brand-500 decoration-2 underline-offset-4"
                >
                  {order.toko.namaToko}
                </Link>
                {order.fulfillment && (
                  <span className="ml-2 rounded-full bg-crust px-3 py-1 text-xs font-bold">
                    {FULFILLMENT_LABEL[order.fulfillment]}
                  </span>
                )}

                <ul className="mt-3 divide-y divide-ink/10 text-sm">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex justify-between gap-4 py-2"
                    >
                      <span>
                        {item.name}{" "}
                        <span className="text-muted-foreground">
                          x{item.quantity}
                        </span>
                      </span>
                      <span className="shrink-0 font-semibold">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 pt-4">
                  <p className="font-display text-xl font-extrabold text-brand-700">
                    {formatCurrency(order.totalPrice)}
                  </p>
                  {canConfirmReceived && (
                    <ReceiveButton
                      action={confirmReceived}
                      label="Pesanan sudah diterima"
                    />
                  )}
                  {order.toko.noWhatsapp && (
                    <a
                      href={buildWaLink(
                        order.toko.noWhatsapp,
                        `Halo, saya mau tanya soal pesanan ${code}.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pop-btn inline-flex items-center gap-2 rounded-full bg-card px-5 py-2.5 text-sm font-bold"
                    >
                      <MessageCircle size={16} /> Hubungi penjual
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
