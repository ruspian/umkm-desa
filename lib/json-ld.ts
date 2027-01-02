import { hargaAkhir } from "./discount";

type ProductForJsonLd = {
  name: string;
  slug: string;
  description: string | null;
  images: string[];
  price: number;
  discount: number | null;
  stock: number;
  toko: { namaToko: string; slug: string };
};

// Data terstruktur schema.org/Product supaya Google bisa menampilkan harga dan
// ketersediaan di hasil pencarian. Isinya sama dengan yang dilihat pembeli.
export const buildProductJsonLd = (
  product: ProductForJsonLd,
  baseUrl: string,
) => {
  const description = product.description?.replace(/\s+/g, " ").trim();

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    url: `${baseUrl}/product/${product.slug}`,
    ...(description ? { description: description.slice(0, 500) } : {}),
    ...(product.images.length > 0 ? { image: product.images } : {}),
    offers: {
      "@type": "Offer",
      url: `${baseUrl}/product/${product.slug}`,
      priceCurrency: "IDR",
      price: hargaAkhir(product.price, product.discount),
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: product.toko.namaToko,
        url: `${baseUrl}/seller/${product.toko.slug}`,
      },
    },
  };
};

// Deskripsi produk ditulis penjual, jadi karakter "<" harus di-escape agar
// tidak bisa menutup tag <script> dan menyisipkan HTML.
export const serializeJsonLd = (data: unknown) =>
  JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
