import type { Fulfillment } from "@/lib/fulfillment";

export type TokoType = {
  id?: string;
  userId?: string;
  namaToko: string;
  deskripsi: string | null;
  logo: string | null;
  alamat: string | null;
  user?: {
    name?: string | null;
    email: string | null;
    image?: string | null;
  } | null;
  noWhatsapp: string | null;
  isVerified?: boolean;
  createdAt?: Date;
  slug?: string;
  activeUntil?: Date | null;
  productLimit?: number | null;
  // cara terima barang yang dilayani toko
  fulfillment?: Fulfillment[];
  deliveryNote?: string | null;
  _count?: { products: number };
};

export type TokoProps = {
  dataToko: TokoType | null;
  verified: boolean | undefined;
};

export type TokoAdminProps = {
  toko: TokoType[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
  totalProduct: number;
  defaultProductLimit?: number | null;
};

export type KurasiTokoProps = {
  daftarToko: TokoType[];
};
