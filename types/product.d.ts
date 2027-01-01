import { KategoriType } from "./category";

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
  toko: {
    id?: string | null;
    namaToko?: string | null;
    noWhatsapp?: string | null;
    logo?: string | null;
    alamat?: string | null;
    slug?: string | null;
  } | null;
};
