import { describe, expect, it } from "vitest";
import { buildProductJsonLd, serializeJsonLd } from "@/lib/json-ld";

const product = {
  name: "Keripik Pisang",
  slug: "keripik-pisang",
  description: "Renyah\n  dan   gurih",
  images: "https://res.cloudinary.com/x/a.jpg",
  price: 20_000,
  discount: 10,
  stock: 5,
  toko: { namaToko: "Bu Sari", slug: "bu-sari" },
};

describe("buildProductJsonLd", () => {
  it("memakai harga setelah diskon dan alamat absolut", () => {
    const ld = buildProductJsonLd(product, "https://asli.test");

    expect(ld["@type"]).toBe("Product");
    expect(ld.url).toBe("https://asli.test/product/keripik-pisang");
    expect(ld.offers.price).toBe(18_000);
    expect(ld.offers.priceCurrency).toBe("IDR");
    expect(ld.offers.seller.url).toBe("https://asli.test/seller/bu-sari");
    expect(ld.description).toBe("Renyah dan gurih");
  });

  it("stok habis menjadi OutOfStock", () => {
    const ld = buildProductJsonLd({ ...product, stock: 0 }, "https://asli.test");
    expect(ld.offers.availability).toBe("https://schema.org/OutOfStock");
  });

  it("menghilangkan gambar dan deskripsi yang kosong", () => {
    const ld = buildProductJsonLd(
      { ...product, images: null, description: "  " },
      "https://asli.test",
    );
    expect("image" in ld).toBe(false);
    expect("description" in ld).toBe(false);
  });
});

describe("serializeJsonLd", () => {
  it("tidak membiarkan </script> dari deskripsi menutup tag", () => {
    const out = serializeJsonLd({ description: "</script><script>alert(1)</script>" });

    expect(out).not.toContain("<");
    expect(JSON.parse(out).description).toBe("</script><script>alert(1)</script>");
  });
});
