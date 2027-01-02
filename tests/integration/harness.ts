import { prisma } from "@/lib/prisma";

// Sesi login dan IP pembeli yang dipakai action. Tiap tes mengaturnya sendiri.
export const mock = {
  session: null as null | { user: { id: string; role: string } },
  ip: "203.0.113.1",
};

let counter = 0;
const uid = () =>
  `${Date.now().toString(36)}${(counter++).toString(36)}${Math.random()
    .toString(36)
    .slice(2, 6)}`;

// Nomor WhatsApp unik supaya pembatas per nomor tidak saling mengganggu antar tes
export const randomWa = () =>
  "628" +
  (1 + Math.floor(Math.random() * 9)) +
  String(Math.floor(Math.random() * 1e8)).padStart(8, "0");

export const randomIp = () =>
  `198.51.100.${Math.floor(Math.random() * 250)}.${counter}`;

const createdUserIds: string[] = [];

type SeedToko = {
  verified?: boolean;
  activeUntil?: Date | null;
  noWhatsapp?: string;
  fulfillment?: ("PICKUP" | "DELIVERY")[];
};

// Penjual + toko. Produk ikut terhapus saat user dihapus (cascade).
export const seedSeller = async (options: SeedToko = {}) => {
  const id = uid();
  const user = await prisma.user.create({
    data: { email: `seller-${id}@test.local`, name: "Penjual", role: "PENJUAL" },
  });
  createdUserIds.push(user.id);

  const toko = await prisma.toko.create({
    data: {
      namaToko: `Toko ${id}`,
      slug: `toko-${id}`,
      noWhatsapp: options.noWhatsapp ?? randomWa(),
      isVerified: options.verified ?? true,
      activeUntil: options.activeUntil ?? null,
      // tanpa opsi ini, bawaan database berlaku (hanya ambil di warung)
      ...(options.fulfillment ? { fulfillment: options.fulfillment } : {}),
      userId: user.id,
    },
  });

  return { user, toko };
};

export const seedBuyer = async () => {
  const user = await prisma.user.create({
    data: { email: `buyer-${uid()}@test.local`, name: "Pembeli", role: "USER" },
  });
  createdUserIds.push(user.id);
  return user;
};

export const seedProduct = async (
  tokoId: string,
  overrides: Partial<{
    price: number;
    discount: number;
    stock: number;
    status: "Pending" | "Approved" | "Rejected";
  }> = {},
) => {
  const id = uid();
  return prisma.product.create({
    data: {
      name: `Produk ${id}`,
      slug: `produk-${id}`,
      description: "Produk uji",
      price: overrides.price ?? 10_000,
      discount: overrides.discount ?? 0,
      stock: overrides.stock ?? 10,
      images: ["https://example.com/a.jpg"],
      status: overrides.status ?? "Approved",
      tokoId,
    },
  });
};

export const seedProductWithVariants = async (
  tokoId: string,
  variants: { option1?: string; option2?: string; price: number; stock: number }[],
  overrides: Partial<{
    discount: number;
    status: "Pending" | "Approved" | "Rejected";
  }> = {},
) => {
  const id = uid();
  return prisma.product.create({
    data: {
      name: `Produk Varian ${id}`,
      slug: `produk-varian-${id}`,
      description: "Produk uji dengan varian",
      price: Math.min(...variants.map((v) => v.price)),
      discount: overrides.discount ?? 0,
      stock: variants.reduce((sum, v) => sum + v.stock, 0),
      images: ["https://example.com/a.jpg"],
      status: overrides.status ?? "Approved",
      tokoId,
      hasVariants: true,
      variantOption1Name: "Warna",
      variantOption2Name: variants.some((v) => v.option2) ? "Ukuran" : null,
      variants: { create: variants },
    },
    include: { variants: true },
  });
};

export const loginAs = (user: { id: string; role: string } | null) => {
  mock.session = user ? { user: { id: user.id, role: user.role } } : null;
};

export const cleanup = async () => {
  await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
  await prisma.rateLimit.deleteMany({
    where: { key: { startsWith: "order:" } },
  });
};
