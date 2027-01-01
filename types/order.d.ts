import { StatusOrder } from "@prisma/client";
import type { Fulfillment } from "@/lib/fulfillment";

// satu baris produk di dalam pesanan
export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  // diisi kalau item ini memesan varian tertentu (warna/ukuran dsb)
  variantId?: string;
}

// pesanan yang ditampilkan di dashboard penjual
export interface OrderRow {
  id: string;
  status: StatusOrder;
  totalPrice: number;
  createdAt: string;
  // batas waktu penjual memproses pesanan menunggu
  expiresAt: string;
  buyerName: string | null;
  buyerWhatsapp: string | null;
  // cara terima yang dipilih pembeli (null = pesanan lama)
  fulfillment: Fulfillment | null;
  // kapan pembeli mengonfirmasi barang diterima (null = belum)
  receivedAt: string | null;
  // kunci link konfirmasi, hanya ada setelah pesanan selesai
  receiveToken: string | null;
  items: OrderItem[];
}
