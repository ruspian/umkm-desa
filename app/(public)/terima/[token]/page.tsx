import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { confirmReceivedByToken } from "@/lib/action";
import { orderCode } from "@/lib/order";
import { storedOrderItemsSchema } from "@/lib/zod";
import { formatCurrency } from "@/lib/formatRupiah";
import ReceiveButton from "@/components/pesanan/ReceiveButton";

export const metadata: Metadata = {
  title: "Konfirmasi pesanan diterima",
  robots: { index: false, follow: false },
};

export default async function TerimaPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const order = await prisma.order.findUnique({
    where: { receiveToken: token },
    select: {
      id: true,
      status: true,
      totalPrice: true,
      items: true,
      receivedAt: true,
      toko: { select: { namaToko: true, slug: true } },
    },
  });

  if (!order || order.status !== "COMPLETED") notFound();

  const parsed = storedOrderItemsSchema.safeParse(order.items);
  const items = parsed.success ? parsed.data : [];

  const confirm = async () => {
    "use server";
    return confirmReceivedByToken(token);
  };

  return (
    <main className="mx-auto max-w-xl px-4 py-12 md:py-16">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">
        Pesananmu sudah sampai?
      </h1>
      <p className="mt-2 text-muted-foreground">
        Konfirmasi dari kamu membantu pembeli lain percaya pada{" "}
        <Link
          href={`/seller/${order.toko.slug}`}
          className="font-bold text-foreground underline decoration-brand-500 decoration-2 underline-offset-4"
        >
          {order.toko.namaToko}
        </Link>
        .
      </p>

      <div className="pop-card mt-8 rounded-3xl bg-card p-5 md:p-6">
        <p className="font-display text-lg font-extrabold">
          {orderCode(order.id)}
        </p>

        <ul className="mt-3 divide-y divide-ink/10 text-sm">
          {items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-2">
              <span>
                {item.name}{" "}
                <span className="text-muted-foreground">x{item.quantity}</span>
              </span>
              <span className="shrink-0 font-semibold">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-3 border-t border-ink/15 pt-4 font-display text-xl font-extrabold text-brand-700">
          {formatCurrency(order.totalPrice)}
        </p>
      </div>

      <div className="mt-8">
        {order.receivedAt ? (
          <p className="inline-flex items-center gap-2 rounded-2xl bg-emerald-100 px-4 py-3 font-bold text-emerald-700">
            <CheckCircle2 size={20} /> Sudah dikonfirmasi. Terima kasih!
          </p>
        ) : (
          <ReceiveButton action={confirm} />
        )}
      </div>
    </main>
  );
}
