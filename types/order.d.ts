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
  buyerName: string | null;
  buyerWhatsapp: string | null;
  items: OrderItem[];
}
