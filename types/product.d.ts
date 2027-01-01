import { KategoriType } from "./category";

// Satu baris varian (warna/ukuran dsb). id ada kalau sudah tersimpan di
// database, kosong untuk baris baru yang belum disubmit dari form.
export type ProductVariantDisplay = {
  id?: string;
  option1?: string;
  option2?: string;
  price: number;
  stock: number;
};

export type ProductType = {
  id: string;
  nama?: string;
  price: number;
  description: string;
  discount: number;
  stock: number;
  images: string[];
  category: KategoriType;
  slug?: string;
  status?: "Pending" | "Approved" | "Rejected";
  hasVariants?: boolean;
  variantOption1Name?: string;
  variantOption2Name?: string;
  variants?: ProductVariantDisplay[];
};

export type ProductProps = {
  products: ProductType[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  verified?: boolean | undefined;
};

type EditProductProps = {
  product: ProductType;
  verified?: boolean | undefined;
};

export interface ModalDeleteProps {
  name: string;
  onConfirm: () => Promise<void> | void;
}

export type ProductAdminType = {
  id: string;
  name: string;
  price: number;
  stock: number;
  discount: number;
  images: string[];
  createdAt: Date;
  category: KategoriType;
  description: string;
  slug?: string;
  toko: {
    id?: string | null;
    namaToko?: string | null;
    user: {
      name: string | null;
      email: string | null;
    } | null;
  } | null;
};

export type ProductAdminProps = {
  products: ProductAdminType[];
  currentPage: number;
  totalCount: number;
  totalPages: number;
};

// satu varian seperti tersimpan di database (id selalu ada)
export type ProductVariantRow = {
  id: string;
  option1: string | null;
  option2: string | null;
  price: number;
  stock: number;
};

export type HomeProductType = {
  id: string;
  name: string;
  price: number;
  stock: number;
  discount: number | null;
  slug: string;
  images: string[];
  category: KategoriType;
  description: string;
  hasVariants: boolean;
  variantOption1Name: string | null;
  variantOption2Name: string | null;
  // hanya diisi di halaman detail produk (butuh join); di kartu listing
  // cukup hasVariants buat label "Mulai dari"
  variants?: ProductVariantRow[];
  toko: {
    id?: string | null;
    namaToko?: string | null;
    noWhatsapp?: string | null;
    logo?: string | null;
    alamat?: string | null;
    slug?: string | null;
  } | null;
};
