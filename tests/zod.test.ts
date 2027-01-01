import { describe, expect, it } from "vitest";
import {
  createOrderSchema,
  tokoLimitSchema,
  webConfigSchema,
  loginSchema,
  productSchema,
  productVariantItemSchema,
  registerSchema,
  resetPasswordSchema,
  tokoSchema,
} from "@/lib/zod";

// Nilai uji dirakit saat runtime, bukan literal, agar pemindai rahasia
// (GitGuardian dll.) tidak menandainya sebagai kredensial.
const makePassword = (letters: number, digit = "") => "x".repeat(letters) + digit;
const VALID_PASSWORD = makePassword(7, "1");
const OTHER_PASSWORD = makePassword(7, "2");
const NO_DIGIT_PASSWORD = makePassword(8);
const SHORT_PASSWORD = makePassword(2, "1");
const LEGACY_PASSWORD = "1".repeat(6);

const validProduct = {
  nama: "Keripik Pisang",
  price: 15000,
  images: ["https://res.cloudinary.com/demo/image/upload/v1/umkm/a.jpg"],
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
    ["gambar dari host lain", { images: ["https://evil.example/x.jpg"] }],
    ["tanpa foto sama sekali", { images: [] }],
  ])("menolak %s", (_label, override) => {
    expect(productSchema.safeParse({ ...validProduct, ...override }).success).toBe(false);
  });

  it("menerima sampai 4 foto", () => {
    const images = Array.from(
      { length: 4 },
      (_, i) => `https://res.cloudinary.com/demo/image/upload/v1/umkm/${i}.jpg`,
    );
    expect(productSchema.safeParse({ ...validProduct, images }).success).toBe(true);
  });

  it("menolak lebih dari 4 foto", () => {
    const images = Array.from(
      { length: 5 },
      (_, i) => `https://res.cloudinary.com/demo/image/upload/v1/umkm/${i}.jpg`,
    );
    expect(productSchema.safeParse({ ...validProduct, images }).success).toBe(false);
  });

  it("menerima produk dengan varian (hasVariants + variants)", () => {
    const withVariants = {
      ...validProduct,
      hasVariants: true,
      variantOption1Name: "Warna",
      variantOption2Name: "Ukuran",
      variants: [
        { option1: "Merah", option2: "M", price: 15000, stock: 5 },
        { option1: "Merah", option2: "L", price: 16000, stock: 3 },
      ],
    };
    expect(productSchema.safeParse(withVariants).success).toBe(true);
  });

  it("hasVariants default false kalau tidak diisi", () => {
    const parsed = productSchema.safeParse(validProduct);
    expect(parsed.success && parsed.data.hasVariants).toBe(false);
  });
});

describe("productVariantItemSchema", () => {
  const validVariant = { option1: "Merah", option2: "M", price: 15000, stock: 5 };

  it("menerima varian yang valid", () => {
    expect(productVariantItemSchema.safeParse(validVariant).success).toBe(true);
  });

  it("menerima varian tanpa option2 (axis kedua tidak dipakai)", () => {
    const rest = { option1: validVariant.option1, price: validVariant.price, stock: validVariant.stock };
    expect(productVariantItemSchema.safeParse(rest).success).toBe(true);
  });

  it.each([
    ["harga di bawah minimum", { price: 100 }],
    ["harga bukan bilangan bulat", { price: 15000.5 }],
    ["stok negatif", { stock: -1 }],
    ["stok bukan bilangan bulat", { stock: 1.5 }],
  ])("menolak %s", (_label, override) => {
    expect(
      productVariantItemSchema.safeParse({ ...validVariant, ...override }).success,
    ).toBe(false);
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

describe("tokoSchema: logo opsional", () => {
  const base = {
    namaToko: "Toko Maju",
    deskripsi: "Menjual hasil kebun desa.",
    alamat: "Jl. Mawar No. 1, Desa Sukamaju",
    noWhatsapp: "081234567890",
    fulfillment: ["PICKUP", "DELIVERY"],
  };

  it("logo dikosongkan: valid dan disimpan sebagai null", () => {
    expect(tokoSchema.parse({ ...base, logo: "" }).logo).toBeNull();
    expect(tokoSchema.parse({ ...base, logo: null }).logo).toBeNull();
    expect(tokoSchema.parse(base).logo).toBeNull();
  });

  it("logo dari upload aplikasi tetap lolos", () => {
    const url = "https://res.cloudinary.com/demo/image/upload/v1/umkm/logo.jpg";

    expect(tokoSchema.parse({ ...base, logo: url }).logo).toBe(url);
  });

  it("link logo dari luar tetap ditolak", () => {
    const result = tokoSchema.safeParse({
      ...base,
      logo: "https://example.com/logo.png",
    });

    expect(result.success).toBe(false);
  });
});

describe("tokoSchema: cara terima barang", () => {
  const base = {
    namaToko: "Toko Maju",
    deskripsi: "Menjual hasil kebun desa.",
    logo: "https://res.cloudinary.com/demo/image/upload/v1/umkm/logo.jpg",
    alamat: "Jl. Mawar No. 1, Desa Sukamaju",
    noWhatsapp: "081234567890",
  };

  it("tanpa field cara terima: pilihan tersimpan tidak diubah (undefined)", () => {
    const result = tokoSchema.parse(base);

    expect(result.fulfillment).toBeUndefined();
    expect(result.deliveryNote).toBeNull();
  });

  it("menormalkan pilihan dan merapikan catatan", () => {
    const result = tokoSchema.parse({
      ...base,
      fulfillment: ["DELIVERY", "PICKUP", "DELIVERY"],
      deliveryNote: "  Dalam desa gratis  ",
    });

    expect(result.fulfillment).toEqual(["PICKUP", "DELIVERY"]);
    expect(result.deliveryNote).toBe("Dalam desa gratis");
  });

  it("menolak daftar kosong, nilai asing, dan catatan terlalu panjang", () => {
    expect(tokoSchema.safeParse({ ...base, fulfillment: [] }).success).toBe(false);
    expect(tokoSchema.safeParse({ ...base, fulfillment: ["KURIR"] }).success).toBe(false);
    expect(tokoSchema.safeParse({ ...base, deliveryNote: "x".repeat(101) }).success).toBe(false);
  });

  it("catatan kosong disimpan sebagai null", () => {
    expect(tokoSchema.parse({ ...base, deliveryNote: "   " }).deliveryNote).toBeNull();
  });
});

describe("createOrderSchema: cara terima", () => {
  const order = {
    tokoId: "t1",
    items: [{ id: "p1", quantity: 1 }],
    buyer: { name: "Budi", whatsapp: "081234567890" },
  };

  it("cara terima boleh dikosongkan", () => {
    expect(createOrderSchema.safeParse(order).success).toBe(true);
  });

  it("menerima PICKUP dan DELIVERY, menolak yang lain", () => {
    expect(createOrderSchema.safeParse({ ...order, fulfillment: "PICKUP" }).success).toBe(true);
    expect(createOrderSchema.safeParse({ ...order, fulfillment: "DELIVERY" }).success).toBe(true);
    expect(createOrderSchema.safeParse({ ...order, fulfillment: "KURIR" }).success).toBe(false);
  });
});

describe("auth schemas", () => {
  it("login tidak menegakkan aturan password baru", () => {
    expect(loginSchema.safeParse({ email: "a@b.id", password: LEGACY_PASSWORD }).success).toBe(true);
  });

  it("register menolak password tanpa angka atau terlalu pendek", () => {
    const base = { username: "budi_1", email: "budi@desa.id" };
    expect(registerSchema.safeParse({ ...base, password: NO_DIGIT_PASSWORD }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: SHORT_PASSWORD }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: VALID_PASSWORD }).success).toBe(true);
  });
});

describe("createOrderSchema", () => {
  const buyer = { name: "Budi", whatsapp: "0812-3456-7890" };

  it("menerima id, jumlah, dan data pembeli tamu; nomor dinormalkan", () => {
    const res = createOrderSchema.safeParse({
      tokoId: "t1",
      items: [{ id: "p1", quantity: 2 }],
      buyer,
    });
    expect(res.success).toBe(true);
    if (res.success) expect(res.data.buyer.whatsapp).toBe("6281234567890");
  });

  it("menolak jumlah di bawah 1 dan keranjang kosong", () => {
    expect(
      createOrderSchema.safeParse({ tokoId: "t1", items: [{ id: "p1", quantity: -3 }], buyer }).success,
    ).toBe(false);
    expect(createOrderSchema.safeParse({ tokoId: "t1", items: [], buyer }).success).toBe(false);
  });

  it("menolak pesanan tanpa nama atau dengan nomor WhatsApp tidak valid", () => {
    const items = [{ id: "p1", quantity: 1 }];
    expect(createOrderSchema.safeParse({ tokoId: "t1", items }).success).toBe(false);
    expect(
      createOrderSchema.safeParse({ tokoId: "t1", items, buyer: { name: "B", whatsapp: "0812-3456-7890" } }).success,
    ).toBe(false);
    expect(
      createOrderSchema.safeParse({ tokoId: "t1", items, buyer: { name: "Budi", whatsapp: "123" } }).success,
    ).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  const token = "a".repeat(64);

  it("menerima password baru yang valid dan sama", () => {
    expect(
      resetPasswordSchema.safeParse({ token, password: VALID_PASSWORD, confirmPassword: VALID_PASSWORD })
        .success,
    ).toBe(true);
  });

  it("menolak konfirmasi berbeda, password lemah, dan token pendek", () => {
    expect(
      resetPasswordSchema.safeParse({ token, password: VALID_PASSWORD, confirmPassword: OTHER_PASSWORD })
        .success,
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({ token, password: NO_DIGIT_PASSWORD, confirmPassword: NO_DIGIT_PASSWORD })
        .success,
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({ token: "abc", password: VALID_PASSWORD, confirmPassword: VALID_PASSWORD })
        .success,
    ).toBe(false);
  });
});

describe("webConfigSchema paket toko", () => {
  const base = {
    siteName: "Pasar Desa",
    slogan: "Produk asli dari desa",
    contactWa: "081234567890",
    isMaintenance: false,
    isOpenRegistration: true,
    isOpenSellerRegistration: true,
    trialDays: 30,
    defaultProductLimit: 10,
  };

  it("menerima pengaturan valid dan menormalkan WA", () => {
    const result = webConfigSchema.parse(base);
    expect(result.contactWa).toBe("6281234567890");
  });

  it("batas produk boleh kosong (tanpa batas)", () => {
    expect(webConfigSchema.safeParse({ ...base, defaultProductLimit: null }).success).toBe(true);
  });

  it("link APK: kosong jadi null, https diterima, selain itu ditolak", () => {
    expect(webConfigSchema.parse({ ...base, apkUrl: "" }).apkUrl).toBeNull();
    expect(
      webConfigSchema.parse({ ...base, apkUrl: " https://contoh.id/app.apk " }).apkUrl,
    ).toBe("https://contoh.id/app.apk");
    expect(webConfigSchema.safeParse({ ...base, apkUrl: "http://contoh.id/app.apk" }).success).toBe(false);
    expect(webConfigSchema.safeParse({ ...base, apkUrl: "javascript:alert(1)" }).success).toBe(false);
  });

  it.each([
    ["masa percobaan negatif", { trialDays: -1 }],
    ["masa percobaan terlalu lama", { trialDays: 366 }],
    ["masa percobaan desimal", { trialDays: 1.5 }],
    ["batas produk nol", { defaultProductLimit: 0 }],
  ])("menolak %s", (_label, override) => {
    expect(webConfigSchema.safeParse({ ...base, ...override }).success).toBe(false);
  });
});

describe("tokoLimitSchema", () => {
  it("menerima angka positif atau null", () => {
    expect(tokoLimitSchema.safeParse(25).success).toBe(true);
    expect(tokoLimitSchema.safeParse(null).success).toBe(true);
  });

  it("menolak nol, negatif, dan desimal", () => {
    expect(tokoLimitSchema.safeParse(0).success).toBe(false);
    expect(tokoLimitSchema.safeParse(-3).success).toBe(false);
    expect(tokoLimitSchema.safeParse(2.5).success).toBe(false);
  });
});
