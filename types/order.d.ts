import { StatusOrder } from "@prisma/client";

// satu baris produk di dalam pesanan
export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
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
  // kapan pembeli mengonfirmasi barang diterima (null = belum)
  receivedAt: string | null;
  // kunci link konfirmasi, hanya ada setelah pesanan selesai
  receiveToken: string | null;
  items: OrderItem[];
}
