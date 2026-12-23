import { normalizeWa } from "./wa";

type CompletedOrder = {
  id: string;
  tokoId: string;
  buyerId: string | null;
  buyerWhatsapp: string | null;
};

type TokoOwner = {
  userId: string;
  noWhatsapp: string | null;
};

// Skor peringkat = jumlah pembeli berbeda yang pesanannya sudah selesai.
// Satu pembeli yang memesan berulang hanya dihitung sekali, dan pesanan dari
// pemilik toko sendiri tidak dihitung, jadi peringkat sulit dicurangi.
export const countUniqueBuyers = (
  orders: CompletedOrder[],
  owners: Map<string, TokoOwner>,
) => {
  const buyersByToko = new Map<string, Set<string>>();

  for (const order of orders) {
    const owner = owners.get(order.tokoId);
    if (!owner) continue;

    const wa = normalizeWa(order.buyerWhatsapp);

    if (order.buyerId && order.buyerId === owner.userId) continue;
    if (wa && wa === normalizeWa(owner.noWhatsapp)) continue;

    // pembeli diidentifikasi lewat nomor WhatsApp, lalu akun, lalu pesanannya
    const key = wa || order.buyerId || order.id;

    const set = buyersByToko.get(order.tokoId) ?? new Set<string>();
    set.add(key);
    buyersByToko.set(order.tokoId, set);
  }

  return new Map(
    [...buyersByToko].map(([tokoId, set]) => [tokoId, set.size] as const),
  );
};
