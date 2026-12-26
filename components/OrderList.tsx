"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency, formatRupiah } from "@/lib/formatRupiah";
import { formatDateDisplay } from "@/lib/formatDate";
import { buildSellerReplyMessage, buildWaLink } from "@/lib/wa";
import { orderCode, receiveUrl } from "@/lib/order";
import { toast } from "sonner";
import { CheckCircle2, Clock, MessageCircle, Package, XCircle } from "lucide-react";
import { cancelOrder, confirmOrder } from "@/lib/action";
import { OrderRow } from "@/types/order";
import { FULFILLMENT_LABEL } from "@/lib/fulfillment";

type OrderTab = "PENDING" | "COMPLETED" | "CANCELLED";

const TABS: { key: OrderTab; label: string; icon: React.ReactNode; active: string }[] = [
  {
    key: "PENDING",
    label: "Pesanan Masuk",
    icon: <Clock size={16} />,
    active: "text-brand-600",
  },
  {
    key: "COMPLETED",
    label: "Selesai",
    icon: <CheckCircle2 size={16} />,
    active: "text-emerald-600",
  },
  {
    key: "CANCELLED",
    label: "Dibatalkan",
    icon: <XCircle size={16} />,
    active: "text-red-600",
  },
];

export default function OrderList({
  initialOrders,
  tokoName,
  baseUrl,
}: {
  initialOrders: OrderRow[];
  tokoName: string;
  baseUrl: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<OrderTab>("PENDING");

  const filteredOrders = initialOrders.filter((o) => o.status === activeTab);
  const pendingCount = initialOrders.filter((o) => o.status === "PENDING").length;

  const replyLink = (order: OrderRow) =>
    buildWaLink(
      order.buyerWhatsapp as string,
      buildSellerReplyMessage({
        status: order.status,
        buyerName: order.buyerName,
        code: orderCode(order.id),
        tokoName,
        lines: order.items,
        fulfillment: order.fulfillment,
        total: formatRupiah(order.totalPrice),
        receiveUrl:
          order.status === "COMPLETED" && order.receiveToken && !order.receivedAt
            ? receiveUrl(baseUrl, order.receiveToken)
            : null,
      }),
    );

  const runAction = (
    action: (id: string) => Promise<{ success: boolean; message: string }>,
    id: string,
  ) => {
    startTransition(async () => {
      const res = await action(id);

      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 p-1 bg-gray-100 rounded-2xl w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${ activeTab === tab.key ?`bg-white shadow-sm ${tab.active}`
                : "text-muted-foreground"
            }`}
          >
            <div className="flex items-center gap-2">
              {tab.icon} {tab.label}
              {tab.key === "PENDING" && pendingCount > 0 && (
                <span className="rounded-full bg-cabai-500 px-2 py-0.5 text-xs leading-none text-white">
                  {pendingCount}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* List Orders */}
      <div className="grid gap-4">
        {filteredOrders.length === 0 ? (
          <div className="py-20 text-center border-2 border-dashed rounded-3xl text-muted-foreground">
            <Package className="mx-auto mb-4 opacity-20" size={48} />
            <p className="font-bold">Belum ada pesanan di kategori ini</p>
          </div>
        ) : (
          filteredOrders.map((order) => (
            <div
              key={order.id}
              data-reveal className="bg-white rounded-3xl p-6 hover:shadow-md transition-all pop-card"
            >
              <div className="flex flex-col md:flex-row justify-between gap-6">
                <div className="space-y-4 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full border-[1.5px] border-ink bg-brand-100 px-3 py-1 text-xs font-bold">
                      {orderCode(order.id)}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      {formatDateDisplay(order.createdAt)}
                    </span>
                    {order.fulfillment && (
                      <span className="rounded-full bg-crust px-3 py-1 text-xs font-bold text-foreground">
                        {FULFILLMENT_LABEL[order.fulfillment]}
                      </span>
                    )}
                    {order.status === "COMPLETED" && (
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          order.receivedAt
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-gray-100 text-muted-foreground"
                        }`}
                      >
                        {order.receivedAt
                          ? "Diterima pembeli"
                          : "Menunggu konfirmasi pembeli"}
                      </span>
                    )}
                    {activeTab === "PENDING" && (
                      <span className="text-xs font-semibold text-cabai-600">
                        Batal otomatis {formatDateDisplay(order.expiresAt)}
                      </span>
                    )}
                  </div>

                  {/* Data pembeli */}
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-sm font-bold text-foreground">
                      {order.buyerName ?? "Pembeli"}
                    </p>
                    {order.buyerWhatsapp && (
                      <a
                        href={replyLink(order)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-ink bg-green-100 px-3 py-1.5 text-xs font-bold text-green-800 transition-colors hover:bg-green-200"
                      >
                        <MessageCircle size={14} /> Hubungi pembeli
                      </a>
                    )}
                  </div>

                  {/* List Item yang dibeli */}
                  <div className="space-y-2">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex justify-between text-sm font-medium"
                      >
                        <span className="text-gray-600">
                          {item.name}{" "}
                          <b className="text-foreground">
                            x{item.quantity}
                          </b>
                        </span>
                        <span>{formatCurrency(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-ink/10 flex justify-between items-center">
                    <p className="text-xs font-bold text-muted-foreground">
                      Total Bayar
                    </p>
                    <p className="text-xl font-bold text-brand-600">
                      {formatCurrency(order.totalPrice)}
                    </p>
                  </div>
                </div>

                {/* Tombol Aksi */}
                {activeTab === "PENDING" && (
                  <div className="flex md:flex-col justify-end gap-2">
                    <button
                      disabled={isPending}
                      onClick={() => runAction(confirmOrder, order.id)}
                      className="px-8 py-4 font-bold text-sm flex items-center gap-2 disabled:opacity-50 pop-btn bg-brand-500 text-ink-fixed rounded-full"
                    >
                      Konfirmasi Terjual
                    </button>
                    <button
                      disabled={isPending}
                      onClick={() => runAction(cancelOrder, order.id)}
                      className="px-8 py-4 bg-gray-100 text-gray-600 rounded-2xl font-bold text-sm hover:bg-red-100 hover:text-red-600 transition-all disabled:opacity-50"
                    >
                      Batalkan
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
