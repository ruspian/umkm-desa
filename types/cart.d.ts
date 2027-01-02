import type { Fulfillment } from "@/lib/fulfillment";

export interface CartItem {
  // id baris keranjang: sama dengan productId kalau tanpa varian, atau
  // `${productId}::${variantId}` kalau item ini punya varian -- supaya dua
  // varian dari produk yang sama jadi dua baris berbeda di keranjang tanpa
  // mengubah cara addItem/removeItem/updateQuantity/syncItems bekerja (semua
  // masih cuma mencocokkan id).
  id: string;
  productId: string;
  variantId?: string;
  name: string;
  price: number;
  image: string;
  tokoName: string;
  tokoWa: string;
  quantity: number;
  stock: number;
  tokoId: string;
}

// data pembeli yang diingat di browser, supaya tidak mengetik ulang
export interface CartBuyer {
  name: string;
  whatsapp: string;
}

// data terbaru dari server untuk satu produk di keranjang
export interface CartSnapshotItem {
  id: string;
  price: number;
  stock: number;
  tokoId?: string;
  fulfillment?: Fulfillment[];
  deliveryNote?: string | null;
}

// cara terima barang yang dilayani sebuah toko (dari server)
export interface CartTokoOptions {
  fulfillment: Fulfillment[];
  deliveryNote: string | null;
}

export interface CartStore {
  items: CartItem[];
  buyer: CartBuyer;
  // "max" kalau jumlah di keranjang sudah mencapai stok
  addItem: (item: CartItem) => "added" | "max";
  removeItem: (id: string) => void;
  clearCart: () => void;
  updateQuantity: (id: string, type: "plus" | "minus") => void;
  setBuyer: (buyer: Partial<CartBuyer>) => void;
  // samakan harga dan stok dengan server; mengembalikan nama produk yang dibuang
  syncItems: (snapshot: CartSnapshotItem[]) => string[];
}
