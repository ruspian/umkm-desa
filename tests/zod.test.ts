import { describe, expect, it } from "vitest";
import {
  createOrderSchema,
  loginSchema,
  productSchema,
  registerSchema,
  resetPasswordSchema,
  tokoSchema,
} from "@/lib/zod";

const validProduct = {
  nama: "Keripik Pisang",
  price: 15000,
  images: "https://res.cloudinary.com/demo/image/upload/v1/umkm/a.jpg",
  stock: 10,
  description: "Keripik pisang renyah khas desa.",
  category: "Makanan",
  discount: 0,
};

describe("productSchema", () => {
  it("menerima produk yang valid", () => {
    expect(productSchema.safeParse(validProduct).success).toBe(true);
  });

  it("menerima stok 0 (barang habis)", () => {
    expect(productSchema.safeParse({ ...validProduct, stock: 0 }).success).toBe(true);
  });

  it.each([
    ["diskon di atas 100", { discount: 101 }],
    ["harga negatif", { price: -1 }],
    ["stok negatif", { stock: -5 }],
    ["kategori ngawur", { category: "Semua" }],
    ["gambar dari host lain", { images: "https://evil.example/x.jpg" }],
  ])("menolak %s", (_label, override) => {
    expect(productSchema.safeParse({ ...validProduct, ...override }).success).toBe(false);
  });
});

describe("tokoSchema", () => {
  it("menormalkan nomor WhatsApp", () => {
    const result = tokoSchema.parse({
      namaToko: "Toko Maju",
      deskripsi: "Menjual hasil kebun desa.",
      logo: "https://res.cloudinary.com/demo/image/upload/v1/umkm/logo.jpg",
      alamat: "Jl. Mawar No. 1, Desa Sukamaju",
      noWhatsapp: "0812-3456-7890".replace(/-/g, ""),
    });

    expect(result.noWhatsapp).toBe("6281234567890");
  });
});

describe("auth schemas", () => {
  it("login tidak menegakkan aturan password baru", () => {
    expect(loginSchema.safeParse({ email: "a@b.id", password: "123456" }).success).toBe(true);
  });

  it("register menolak password tanpa angka atau terlalu pendek", () => {
    const base = { username: "budi_1", email: "budi@desa.id" };
    expect(registerSchema.safeParse({ ...base, password: "abcdefgh" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "abc123" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "abcdefg1" }).success).toBe(true);
  });
});

describe("createOrderSchema", () => {
  it("hanya menerima id dan jumlah, jumlah minimal 1", () => {
    expect(
      createOrderSchema.safeParse({ tokoId: "t1", items: [{ id: "p1", quantity: 2 }] }).success,
    ).toBe(true);
    expect(
      createOrderSchema.safeParse({ tokoId: "t1", items: [{ id: "p1", quantity: -3 }] }).success,
    ).toBe(false);
    expect(createOrderSchema.safeParse({ tokoId: "t1", items: [] }).success).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  const token = "a".repeat(64);

  it("menerima password baru yang valid dan sama", () => {
    expect(
      resetPasswordSchema.safeParse({ token, password: "abcdefg1", confirmPassword: "abcdefg1" })
        .success,
    ).toBe(true);
  });

  it("menolak konfirmasi berbeda, password lemah, dan token pendek", () => {
    expect(
      resetPasswordSchema.safeParse({ token, password: "abcdefg1", confirmPassword: "abcdefg2" })
        .success,
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({ token, password: "abcdefgh", confirmPassword: "abcdefgh" })
        .success,
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({ token: "abc", password: "abcdefg1", confirmPassword: "abcdefg1" })
        .success,
    ).toBe(false);
  });
});
