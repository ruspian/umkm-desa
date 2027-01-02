import { z } from "zod";
import { FULFILLMENT_METHODS, normalizeFulfillment } from "./fulfillment";
import { isAllowedImageUrl } from "./image-hosts";
import { normalizeWa } from "./wa";

export const PRODUCT_CATEGORIES = [
  "Makanan",
  "Kerajinan",
  "Fashion",
  "Minuman",
  "Lainnya",
] as const;

export const STATUS_PRODUCT_VALUES = ["Pending", "Approved", "Rejected"] as const;

const WA_REGEX = /^(\+62|62|0)8[1-9][0-9]{6,10}$/;

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Email wajib diisi")
  .email("Format email tidak valid");

// bcrypt hanya memakai 72 byte pertama, jadi batasi di situ
export const passwordSchema = z
  .string()
  .min(8, "Password minimal 8 karakter")
  .max(72, "Password maksimal 72 karakter")
  .regex(/[0-9]/, "Password harus mengandung setidaknya satu angka");

const imageUrlField = (label: string) =>
  z
    .string()
    .min(1, `${label} wajib diisi`)
    .url(`Format link ${label.toLowerCase()} tidak valid`)
    .refine(isAllowedImageUrl, `${label} harus diunggah lewat aplikasi`);

const waField = z
  .string()
  .trim()
  .regex(
    WA_REGEX,
    "Nomor HP tidak valid (Gunakan format 08xxx atau 628xxx)",
  )
  .transform(normalizeWa);

// login schema: sengaja tidak menegakkan aturan password baru di sini,
// supaya akun lama tetap bisa masuk.
export const loginSchema = z.object({
  email: emailField,
  password: z
    .string()
    .min(1, "Password wajib diisi")
    .max(72, "Password terlalu panjang"),
});
export type LoginSchema = z.infer<typeof loginSchema>;

// lupa password (kirim link ke email)
export const forgotPasswordSchema = z.object({ email: emailField });

// register schema
export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(2, "Username minimal 2 karakter!")
    .max(30, "Username terlalu panjang!")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username hanya boleh huruf, angka, dan underscore",
    ),
  email: emailField,
  password: passwordSchema,
});
export type RegisterSchema = z.infer<typeof registerSchema>;

// varian produk (warna/ukuran dsb), dipakai di dalam productSchema
const variantOptionNameSchema = z
  .string()
  .trim()
  .min(1, "Nama varian wajib diisi")
  .max(20, "Nama varian maksimal 20 karakter");

const variantOptionValueSchema = z
  .string()
  .trim()
  .min(1, "Nilai varian wajib diisi")
  .max(30, "Nilai varian maksimal 30 karakter");

export const productVariantItemSchema = z.object({
  option1: variantOptionValueSchema.optional(),
  option2: variantOptionValueSchema.optional(),
  price: z.coerce
    .number()
    .int("Harga varian harus angka bulat")
    .min(500, "Harga varian minimal Rp 500")
    .max(100_000_000, "Harga varian terlalu besar"),
  stock: z.coerce
    .number()
    .int("Stok varian harus angka bulat")
    .min(0, "Stok varian tidak boleh negatif")
    .max(1_000_000, "Stok varian terlalu besar"),
});
export type ProductVariantItem = z.infer<typeof productVariantItemSchema>;

// product schema
export const productSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(4, "Nama produk minimal 4 karakter")
    .max(50, "Nama produk maksimal 50 karakter"),

  // coerce: otomatis mengubah string dari form ke number
  price: z.coerce
    .number()
    .int("Harga harus angka bulat")
    .min(500, "Harga minimal Rp 500")
    .max(100_000_000, "Harga terlalu besar"),

  images: z
    .array(imageUrlField("Gambar"))
    .min(1, "Minimal 1 foto produk")
    .max(4, "Maksimal 4 foto produk"),

  stock: z.coerce
    .number()
    .int("Stok harus angka bulat")
    .min(0, "Stok tidak boleh negatif")
    .max(1_000_000, "Stok terlalu besar"),

  description: z
    .string()
    .trim()
    .min(10, "Deskripsi minimal 10 karakter!")
    .max(1000, "Deskripsi maksimal 1000 karakter"),

  category: z
    .string()
    .refine(
      (value) => (PRODUCT_CATEGORIES as readonly string[]).includes(value),
      "Kategori belum dipilih!",
    ),

  discount: z.coerce
    .number()
    .int("Diskon harus angka bulat")
    .min(0, "Diskon tidak boleh negatif")
    .max(100, "Diskon maksimal 100%")
    .default(0),

  // Varian (opsional). Kalau hasVariants true, price & stock di atas dihitung
  // ulang di server dari isi variants (lihat action.ts) -- nilai konsistensi
  // lain (kombinasi dobel, option2 wajib kalau labelnya diisi) juga dicek di
  // sana supaya editProductSchema (lewat .extend) tetap bisa dipakai.
  hasVariants: z.coerce.boolean().default(false),
  variantOption1Name: variantOptionNameSchema.optional(),
  variantOption2Name: variantOptionNameSchema.optional(),
  variants: z
    .array(productVariantItemSchema)
    .max(40, "Maksimal 40 varian")
    .optional(),
});
export type ProductSchema = z.infer<typeof productSchema>;

export const editProductSchema = productSchema.extend({
  id: z.string().min(1, "Produk tidak valid"),
});

// toko schema
export const tokoSchema = z.object({
  namaToko: z
    .string()
    .trim()
    .min(4, "Nama Toko minimal 4 karakter")
    .max(20, "Nama Toko maksimal 20 karakter"),

  deskripsi: z
    .string()
    .trim()
    .min(10, "Deskripsi minimal 10 karakter!")
    .max(1000, "Deskripsi maksimal 1000 karakter"),

  // Logo boleh dikosongkan (toko tanpa logo tampil dengan inisial).
  // String kosong disimpan sebagai null.
  logo: z
    .union([z.literal(""), imageUrlField("Logo")])
    .nullish()
    .transform((value) => value || null),

  alamat: z
    .string()
    .trim()
    .min(10, "Alamat minimal 10 karakter!")
    .max(100, "Alamat maksimal 100 karakter"),

  noWhatsapp: waField,

  // Cara terima barang yang dilayani toko. Kalau tidak dikirim (halaman lama),
  // pilihan yang sudah tersimpan tidak diubah.
  fulfillment: z
    .array(z.enum(FULFILLMENT_METHODS))
    .min(1, "Pilih minimal satu cara terima barang")
    .transform((list) => normalizeFulfillment(list))
    .optional(),

  deliveryNote: z
    .string()
    .trim()
    .max(100, "Catatan pengantaran maksimal 100 karakter")
    .nullish()
    .transform((value) => value || null),
});
export type TokoSchema = z.infer<typeof tokoSchema>;

// profil user / admin
export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter")
    .max(60, "Nama maksimal 60 karakter"),
  email: emailField,
  image: z
    .string()
    .refine(
      (value) => value === "" || isAllowedImageUrl(value),
      "Format link foto tidak valid",
    )
    .optional(),
});

// alamat dan WhatsApp user
export const addressSchema = z.object({
  alamat: z.string().trim().max(200, "Alamat maksimal 200 karakter"),
  whatsapp: z.union([z.literal(""), waField]),
});

// pengaturan umum web
export const webConfigSchema = z.object({
  siteName: z
    .string()
    .trim()
    .min(2, "Nama situs minimal 2 karakter")
    .max(40, "Nama situs maksimal 40 karakter"),
  slogan: z
    .string()
    .trim()
    .min(2, "Slogan minimal 2 karakter")
    .max(120, "Slogan maksimal 120 karakter"),
  contactWa: waField,
  isMaintenance: z.boolean(),
  isOpenRegistration: z.boolean(),
  isOpenSellerRegistration: z.boolean(),
  // kosong = tidak ada menu unduh aplikasi
  apkUrl: z
    .string()
    .trim()
    .max(500, "Link APK terlalu panjang")
    .refine(
      (value) => value === "" || /^https:\/\/[^\s]+$/.test(value),
      "Link APK harus diawali https://",
    )
    .transform((value) => value || null)
    .optional(),
  trialDays: z
    .number("Masa percobaan harus berupa angka")
    .int("Masa percobaan harus bilangan bulat")
    .min(0, "Masa percobaan tidak boleh negatif")
    .max(365, "Masa percobaan maksimal 365 hari"),
  // null = tanpa batas
  defaultProductLimit: z
    .number("Batas produk harus berupa angka")
    .int("Batas produk harus bilangan bulat")
    .min(1, "Batas produk minimal 1")
    .max(100000, "Batas produk terlalu besar")
    .nullable(),
});

// atur batas produk satu toko. null = ikut batas bawaan
export const tokoLimitSchema = z
  .number("Batas produk harus berupa angka")
  .int("Batas produk harus bilangan bulat")
  .min(1, "Batas produk minimal 1")
  .max(100000, "Batas produk terlalu besar")
  .nullable();

// pilihan perpanjangan masa aktif toko (hari)
export const EXTEND_DAY_OPTIONS = [30, 90, 180, 365] as const;

// reset password lewat link dari admin
export const resetPasswordSchema = z
  .object({
    token: z.string().min(20, "Link tidak valid").max(128, "Link tidak valid"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password baru dan konfirmasi password harus sama!",
    path: ["confirmPassword"],
  });

// ganti password
export const securitySchema = z
  .object({
    oldPassword: z.string().min(1, "Password lama wajib diisi"),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Password baru dan konfirmasi password harus sama!",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.oldPassword, {
    message: "Password baru tidak boleh sama dengan password lama!",
    path: ["newPassword"],
  });

// pesanan: client hanya boleh mengirim id produk dan jumlah.
// Harga, nama, dan total dihitung ulang di server.
export const createOrderSchema = z.object({
  tokoId: z.string().min(1, "Toko tidak valid"),
  // Cara terima yang dipilih pembeli. Boleh kosong kalau toko hanya melayani satu cara.
  fulfillment: z.enum(FULFILLMENT_METHODS).optional(),
  // Pembeli tidak wajib punya akun, jadi nama dan WhatsApp diisi di keranjang
  buyer: z.object({
    name: z
      .string()
      .trim()
      .min(2, "Nama minimal 2 karakter")
      .max(60, "Nama maksimal 60 karakter"),
    // pembeli sering mengetik dengan spasi atau tanda hubung: "0812 3456 7890"
    whatsapp: z
      .string()
      .transform((value) => value.replace(/[\s().-]/g, ""))
      .pipe(waField),
  }),
  items: z
    .array(
      z.object({
        id: z.string().min(1, "Produk tidak valid"),
        // diisi kalau pembeli memilih varian (warna/ukuran dsb)
        variantId: z.string().min(1).optional(),
        quantity: z.coerce
          .number()
          .int("Jumlah harus angka bulat")
          .min(1, "Jumlah minimal 1")
          .max(999, "Jumlah terlalu besar"),
      }),
    )
    .min(1, "Keranjang kosong")
    .max(50, "Terlalu banyak jenis produk dalam satu pesanan"),
});

// akun baru yang dibuat admin. Password dibuat acak oleh server.
export const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter")
    .max(60, "Nama maksimal 60 karakter"),
  email: emailField,
  role: z.enum(["USER", "PENJUAL", "ADMIN"], { message: "Role tidak valid" }),
});

// bentuk item yang disimpan di Order.items
export const storedOrderItemsSchema = z.array(
  z.object({
    id: z.string().min(1),
    name: z.string(),
    quantity: z.number().int().min(1),
    price: z.number().int().min(0),
    // diisi kalau item ini memesan varian tertentu; dipakai confirmOrder buat
    // menentukan stok mana yang dikurangi (ProductVariant, bukan Product)
    variantId: z.string().min(1).optional(),
  }),
);
