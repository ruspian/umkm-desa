import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  loginAs,
  mock,
  randomIp,
  randomWa,
  seedBuyer,
  seedProduct,
  seedProductWithVariants,
  seedSeller,
} from "./harness";

vi.mock("@/lib/auth", () => ({
  auth: async () => mock.session,
  signIn: vi.fn(),
}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": mock.ip }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { prisma } from "@/lib/prisma";
import {
  cancelOrder,
  confirmOrder,
  confirmReceivedByBuyer,
  confirmReceivedByToken,
  createOrder,
  getCartSnapshot,
} from "@/lib/action";
import { MAX_PENDING_PER_BUYER, ORDER_EXPIRY_MS } from "@/lib/order";

// kunci yang pasti salah
const BAD_KEY = "x".repeat(24);

const order = (
  tokoId: string,
  items: { id: string; quantity: number; variantId?: string }[],
  buyer = { name: "Budi", whatsapp: randomWa() },
) => createOrder({ tokoId, items, buyer });

const stockOf = async (id: string) =>
  (await prisma.product.findUniqueOrThrow({ where: { id } })).stock;

beforeEach(() => {
  mock.ip = randomIp();
  loginAs(null);
});

afterAll(cleanup);

describe("createOrder", () => {
  it("pembeli tamu bisa memesan, total dihitung server dari harga terbaru", async () => {
    const { toko } = await seedSeller();
    const a = await seedProduct(toko.id, { price: 20_000, discount: 10 });
    const b = await seedProduct(toko.id, { price: 5_000 });

    const result = await order(toko.id, [
      { id: a.id, quantity: 2 },
      { id: b.id, quantity: 3 },
    ]);

    expect(result.success).toBe(true);
    // 2 x 18.000 (diskon 10%) + 3 x 5.000
    expect(result.data?.totalPrice).toBe(51_000);
    expect(result.data?.code).toMatch(/^#[A-Z0-9]{5}$/);

    const saved = await prisma.order.findUniqueOrThrow({
      where: { id: result.data!.orderId },
    });
    expect(saved.status).toBe("PENDING");
    expect(saved.buyerId).toBeNull();
    expect(saved.totalPrice).toBe(51_000);
  });

  describe("cara terima barang", () => {
    const orderWith = (
      tokoId: string,
      productId: string,
      fulfillment?: "PICKUP" | "DELIVERY",
    ) =>
      createOrder({
        tokoId,
        fulfillment,
        items: [{ id: productId, quantity: 1 }],
        buyer: { name: "Budi", whatsapp: randomWa() },
      });

    it("toko baru hanya melayani ambil di warung, dan pesanan memakainya otomatis", async () => {
      const { toko } = await seedSeller();
      const p = await seedProduct(toko.id);

      expect(toko.fulfillment).toEqual(["PICKUP"]);

      const result = await orderWith(toko.id, p.id);

      expect(result.success).toBe(true);
      expect(result.data?.fulfillment).toBe("PICKUP");

      const saved = await prisma.order.findUniqueOrThrow({
        where: { id: result.data!.orderId },
      });
      expect(saved.fulfillment).toBe("PICKUP");
    });

    it("menolak pengantaran di toko yang tidak mengantar, tanpa mengurangi apa pun", async () => {
      const { toko } = await seedSeller();
      const p = await seedProduct(toko.id);

      const result = await orderWith(toko.id, p.id, "DELIVERY");

      expect(result.success).toBe(false);
      expect(result.message).toContain("tidak melayani pengantaran");
      expect(await prisma.order.count({ where: { tokoId: toko.id } })).toBe(0);
    });

    it("toko dua cara: pilihan pembeli disimpan", async () => {
      const { toko } = await seedSeller({ fulfillment: ["PICKUP", "DELIVERY"] });
      const p = await seedProduct(toko.id);

      const result = await orderWith(toko.id, p.id, "DELIVERY");

      expect(result.success).toBe(true);
      expect(result.data?.fulfillment).toBe("DELIVERY");
      expect(
        (await prisma.order.findUniqueOrThrow({ where: { id: result.data!.orderId } }))
          .fulfillment,
      ).toBe("DELIVERY");
    });

    it("toko dua cara: pembeli wajib memilih", async () => {
      const { toko } = await seedSeller({ fulfillment: ["PICKUP", "DELIVERY"] });
      const p = await seedProduct(toko.id);

      const result = await orderWith(toko.id, p.id);

      expect(result.success).toBe(false);
      expect(result.message).toContain("Pilih cara terima");
    });

    it("toko yang hanya mengantar: otomatis diantar, ambil di warung ditolak", async () => {
      const { toko } = await seedSeller({ fulfillment: ["DELIVERY"] });
      const p = await seedProduct(toko.id);

      expect((await orderWith(toko.id, p.id, "PICKUP")).success).toBe(false);

      const auto = await orderWith(toko.id, p.id);
      expect(auto.success).toBe(true);
      expect(auto.data?.fulfillment).toBe("DELIVERY");
    });

    it("snapshot keranjang memuat layanan toko", async () => {
      const { toko } = await seedSeller({ fulfillment: ["PICKUP", "DELIVERY"] });
      const p = await seedProduct(toko.id);
      await prisma.toko.update({
        where: { id: toko.id },
        data: { deliveryNote: "Dalam desa gratis" },
      });

      const [entry] = await getCartSnapshot([p.id]);

      expect(entry.tokoId).toBe(toko.id);
      expect(entry.fulfillment).toEqual(["PICKUP", "DELIVERY"]);
      expect(entry.deliveryNote).toBe("Dalam desa gratis");
    });
  });

  it("mengaitkan pesanan ke akun kalau pembeli login", async () => {
    const { toko } = await seedSeller();
    const p = await seedProduct(toko.id);
    const buyer = await seedBuyer();
    loginAs(buyer);

    const result = await order(toko.id, [{ id: p.id, quantity: 1 }]);

    expect(result.success).toBe(true);
    const saved = await prisma.order.findUniqueOrThrow({
      where: { id: result.data!.orderId },
    });
    expect(saved.buyerId).toBe(buyer.id);
  });

  it("stok tidak berkurang saat pesanan dibuat", async () => {
    const { toko } = await seedSeller();
    const p = await seedProduct(toko.id, { stock: 5 });

    await order(toko.id, [{ id: p.id, quantity: 2 }]);

    expect(await stockOf(p.id)).toBe(5);
  });

  it("menggabungkan produk yang sama dalam satu pesanan", async () => {
    const { toko } = await seedSeller();
    const p = await seedProduct(toko.id, { price: 1_000, stock: 5 });

    const result = await order(toko.id, [
      { id: p.id, quantity: 2 },
      { id: p.id, quantity: 1 },
    ]);

    expect(result.success).toBe(true);
    expect(result.data?.items).toHaveLength(1);
    expect(result.data?.totalPrice).toBe(3_000);
  });

  it("menolak jumlah di atas stok", async () => {
    const { toko } = await seedSeller();
    const p = await seedProduct(toko.id, { stock: 2 });

    const result = await order(toko.id, [{ id: p.id, quantity: 3 }]);

    expect(result.success).toBe(false);
    expect(result.message).toContain("Stok");
  });

  it("menolak produk toko lain, produk belum disetujui, dan toko belum terverifikasi", async () => {
    const { toko } = await seedSeller();
    const other = await seedSeller();
    const unverified = await seedSeller({ verified: false });
    const lapak = await seedProduct(other.toko.id);
    const pending = await seedProduct(toko.id, { status: "Pending" });
    const fromUnverified = await seedProduct(unverified.toko.id);

    expect(
      (await order(toko.id, [{ id: lapak.id, quantity: 1 }])).success,
    ).toBe(false);
    expect(
      (await order(toko.id, [{ id: pending.id, quantity: 1 }])).success,
    ).toBe(false);
    expect(
      (await order(unverified.toko.id, [{ id: fromUnverified.id, quantity: 1 }]))
        .success,
    ).toBe(false);
  });

  it("menolak toko yang masa aktifnya sudah habis", async () => {
    const { toko } = await seedSeller({
      activeUntil: new Date(Date.now() - 1000),
    });
    const p = await seedProduct(toko.id);

    const result = await order(toko.id, [{ id: p.id, quantity: 1 }]);

    expect(result.success).toBe(false);
  });

  it("menolak pesanan ke toko sendiri, baik lewat akun maupun nomor WhatsApp", async () => {
    const { user, toko } = await seedSeller({ noWhatsapp: "6281234500001" });
    const p = await seedProduct(toko.id);

    loginAs(user);
    expect((await order(toko.id, [{ id: p.id, quantity: 1 }])).success).toBe(
      false,
    );

    loginAs(null);
    const viaWa = await order(toko.id, [{ id: p.id, quantity: 1 }], {
      name: "Penyamar",
      whatsapp: "081234500001",
    });
    expect(viaWa.success).toBe(false);
    expect(viaWa.message).toContain("tokomu sendiri");
  });

  it("membatasi pesanan menunggu per pembeli per toko", async () => {
    const { toko } = await seedSeller();
    const p = await seedProduct(toko.id, { stock: 100 });
    const buyer = { name: "Budi", whatsapp: randomWa() };

    for (let i = 0; i < MAX_PENDING_PER_BUYER; i++) {
      const ok = await order(toko.id, [{ id: p.id, quantity: 1 }], buyer);
      expect(ok.success).toBe(true);
    }

    const blocked = await order(toko.id, [{ id: p.id, quantity: 1 }], buyer);
    expect(blocked.success).toBe(false);
    expect(blocked.message).toContain("belum diproses");
  });

  it("pesanan menunggu yang kedaluwarsa dibatalkan dan tidak lagi menghitung ke batas", async () => {
    const { toko } = await seedSeller();
    const p = await seedProduct(toko.id, { stock: 100 });
    const buyer = { name: "Budi", whatsapp: randomWa() };

    for (let i = 0; i < MAX_PENDING_PER_BUYER; i++) {
      await order(toko.id, [{ id: p.id, quantity: 1 }], buyer);
    }
    await prisma.order.updateMany({
      where: { tokoId: toko.id },
      data: { createdAt: new Date(Date.now() - ORDER_EXPIRY_MS - 1000) },
    });

    const result = await order(toko.id, [{ id: p.id, quantity: 1 }], buyer);

    expect(result.success).toBe(true);
    const cancelled = await prisma.order.count({
      where: { tokoId: toko.id, status: "CANCELLED" },
    });
    expect(cancelled).toBe(MAX_PENDING_PER_BUYER);
  });

  it("membatasi pesanan per IP", async () => {
    const { toko } = await seedSeller();
    const p = await seedProduct(toko.id, { stock: 100 });
    mock.ip = randomIp();

    let lastMessage = "";
    let blockedAt = -1;
    for (let i = 0; i < 12; i++) {
      // nomor WA beda-beda supaya yang kena batas adalah IP-nya
      const r = await order(toko.id, [{ id: p.id, quantity: 1 }]);
      if (!r.success) {
        blockedAt = i;
        lastMessage = r.message;
        break;
      }
    }

    expect(blockedAt).toBe(10);
    expect(lastMessage).toContain("Terlalu banyak");
  });

  it("membatasi pesanan per nomor WhatsApp walau IP berganti", async () => {
    const { toko } = await seedSeller();
    const p = await seedProduct(toko.id, { stock: 100 });
    const whatsapp = randomWa();

    // 6 pesanan per nomor. Batas pesanan menunggu (3) per toko, jadi
    // sebar ke tiga toko supaya yang kena adalah batas per nomor.
    const sellers = [toko, (await seedSeller()).toko, (await seedSeller()).toko];
    const products = [p, ...(await Promise.all(sellers.slice(1).map((t) => seedProduct(t.id, { stock: 100 }))))];

    const results: boolean[] = [];
    for (let i = 0; i < 7; i++) {
      mock.ip = randomIp();
      const index = i % 3;
      const r = await order(
        sellers[index].id,
        [{ id: products[index].id, quantity: 1 }],
        { name: "Budi", whatsapp },
      );
      results.push(r.success);
    }

    expect(results.slice(0, 6).every(Boolean)).toBe(true);
    expect(results[6]).toBe(false);
  });
});

describe("confirmOrder", () => {
  const placeOrder = async (stock = 10, quantity = 3) => {
    const seller = await seedSeller();
    const product = await seedProduct(seller.toko.id, { stock });
    const created = await order(seller.toko.id, [
      { id: product.id, quantity },
    ]);
    return { ...seller, product, orderId: created.data!.orderId };
  };

  it("mengurangi stok saat penjual mengonfirmasi dan menandai pesanan selesai", async () => {
    const { user, product, orderId } = await placeOrder(10, 3);
    loginAs(user);

    const result = await confirmOrder(orderId);

    expect(result.success).toBe(true);
    expect(await stockOf(product.id)).toBe(7);
    const saved = await prisma.order.findUniqueOrThrow({ where: { id: orderId } });
    expect(saved.status).toBe("COMPLETED");
  });

  it("tidak mengurangi stok dua kali kalau dikonfirmasi ulang", async () => {
    const { user, product, orderId } = await placeOrder(10, 3);
    loginAs(user);

    await confirmOrder(orderId);
    const again = await confirmOrder(orderId);

    expect(again.success).toBe(false);
    expect(await stockOf(product.id)).toBe(7);
  });

  it("dua konfirmasi bersamaan hanya berhasil satu kali", async () => {
    const { user, product, orderId } = await placeOrder(10, 3);
    loginAs(user);

    const [a, b] = await Promise.all([
      confirmOrder(orderId),
      confirmOrder(orderId),
    ]);

    expect([a.success, b.success].filter(Boolean)).toHaveLength(1);
    expect(await stockOf(product.id)).toBe(7);
  });

  it("gagal dan membatalkan perubahan kalau stok sudah tidak cukup", async () => {
    const { user, toko, product, orderId } = await placeOrder(5, 4);
    // stok terpakai penjualan lain di luar aplikasi
    await prisma.product.update({ where: { id: product.id }, data: { stock: 2 } });
    loginAs(user);

    const result = await confirmOrder(orderId);

    expect(result.success).toBe(false);
    expect(result.message).toContain("Stok");
    expect(await stockOf(product.id)).toBe(2);
    const saved = await prisma.order.findFirstOrThrow({
      where: { id: orderId, tokoId: toko.id },
    });
    expect(saved.status).toBe("PENDING");
  });

  it("pesanan kedaluwarsa dibatalkan, bukan dikonfirmasi", async () => {
    const { user, product, orderId } = await placeOrder(10, 3);
    await prisma.order.update({
      where: { id: orderId },
      data: { createdAt: new Date(Date.now() - ORDER_EXPIRY_MS - 1000) },
    });
    loginAs(user);

    const result = await confirmOrder(orderId);

    expect(result.success).toBe(false);
    expect(await stockOf(product.id)).toBe(10);
    const saved = await prisma.order.findUniqueOrThrow({ where: { id: orderId } });
    expect(saved.status).toBe("CANCELLED");
  });

  it("penjual lain tidak bisa mengonfirmasi pesanan toko ini", async () => {
    const { product, orderId } = await placeOrder(10, 3);
    const stranger = await seedSeller();
    loginAs(stranger.user);

    const result = await confirmOrder(orderId);

    expect(result.success).toBe(false);
    expect(await stockOf(product.id)).toBe(10);
  });

  it("pembeli biasa dan pengunjung tanpa login ditolak", async () => {
    const { orderId } = await placeOrder();

    loginAs(null);
    expect((await confirmOrder(orderId)).success).toBe(false);

    loginAs(await seedBuyer());
    expect((await confirmOrder(orderId)).success).toBe(false);
  });
});

describe("varian produk", () => {
  it("memesan varian tertentu: harga & nama ikut varian, stok varian yang dicek", async () => {
    const seller = await seedSeller();
    const product = await seedProductWithVariants(seller.toko.id, [
      { option1: "Merah", option2: "M", price: 15_000, stock: 5 },
      { option1: "Merah", option2: "L", price: 18_000, stock: 2 },
    ]);
    const [merahM, merahL] = product.variants;

    const result = await order(seller.toko.id, [
      { id: product.id, variantId: merahM.id, quantity: 2 },
    ]);

    expect(result.success).toBe(true);
    expect(result.data?.totalPrice).toBe(30_000);

    const saved = await prisma.order.findUniqueOrThrow({
      where: { id: result.data!.orderId },
    });
    const items = saved.items as { id: string; name: string; variantId?: string }[];
    expect(items[0].variantId).toBe(merahM.id);
    expect(items[0].name).toContain("Merah - M");
    expect(items[0].variantId).not.toBe(merahL.id);
  });

  it("dua varian produk yang sama jadi dua baris pesanan terpisah", async () => {
    const seller = await seedSeller();
    const product = await seedProductWithVariants(seller.toko.id, [
      { option1: "Merah", option2: "M", price: 15_000, stock: 5 },
      { option1: "Biru", option2: "L", price: 16_000, stock: 5 },
    ]);
    const [merah, biru] = product.variants;

    const result = await order(seller.toko.id, [
      { id: product.id, variantId: merah.id, quantity: 1 },
      { id: product.id, variantId: biru.id, quantity: 2 },
    ]);

    expect(result.success).toBe(true);
    expect(result.data?.totalPrice).toBe(15_000 + 2 * 16_000);
  });

  it("menolak kalau produk punya varian tapi variantId tidak dikirim", async () => {
    const seller = await seedSeller();
    const product = await seedProductWithVariants(seller.toko.id, [
      { option1: "Merah", price: 15_000, stock: 5 },
    ]);

    const result = await order(seller.toko.id, [{ id: product.id, quantity: 1 }]);

    expect(result.success).toBe(false);
  });

  it("menolak kalau stok varian tidak cukup", async () => {
    const seller = await seedSeller();
    const product = await seedProductWithVariants(seller.toko.id, [
      { option1: "Merah", price: 15_000, stock: 1 },
    ]);
    const [merah] = product.variants;

    const result = await order(seller.toko.id, [
      { id: product.id, variantId: merah.id, quantity: 2 },
    ]);

    expect(result.success).toBe(false);
    expect(result.message).toContain("Stok");
  });

  it("confirmOrder mengurangi stok varian yang dipesan saja, dan ikut mengurangi ringkasan stok produk", async () => {
    const seller = await seedSeller();
    const product = await seedProductWithVariants(seller.toko.id, [
      { option1: "Merah", price: 15_000, stock: 5 },
      { option1: "Biru", price: 15_000, stock: 5 },
    ]);
    const [merah, biru] = product.variants;

    const created = await order(seller.toko.id, [
      { id: product.id, variantId: merah.id, quantity: 2 },
    ]);
    loginAs(seller.user);

    const result = await confirmOrder(created.data!.orderId);
    expect(result.success).toBe(true);

    const merahAfter = await prisma.productVariant.findUniqueOrThrow({
      where: { id: merah.id },
    });
    const biruAfter = await prisma.productVariant.findUniqueOrThrow({
      where: { id: biru.id },
    });
    expect(merahAfter.stock).toBe(3);
    expect(biruAfter.stock).toBe(5);
    expect(await stockOf(product.id)).toBe(8); // total 10 - 2 terpesan
  });

  it("confirmOrder gagal kalau stok varian sudah tidak cukup, tidak mengubah apa pun", async () => {
    const seller = await seedSeller();
    const product = await seedProductWithVariants(seller.toko.id, [
      { option1: "Merah", price: 15_000, stock: 5 },
    ]);
    const [merah] = product.variants;

    const created = await order(seller.toko.id, [
      { id: product.id, variantId: merah.id, quantity: 3 },
    ]);
    // stok varian terpakai penjualan lain di luar aplikasi
    await prisma.productVariant.update({
      where: { id: merah.id },
      data: { stock: 1 },
    });
    loginAs(seller.user);

    const result = await confirmOrder(created.data!.orderId);

    expect(result.success).toBe(false);
    const merahAfter = await prisma.productVariant.findUniqueOrThrow({
      where: { id: merah.id },
    });
    expect(merahAfter.stock).toBe(1);
  });
});

describe("cancelOrder", () => {
  it("penjual membatalkan pesanannya, stok tetap, dan tidak bisa dikonfirmasi lagi", async () => {
    const seller = await seedSeller();
    const product = await seedProduct(seller.toko.id, { stock: 10 });
    const created = await order(seller.toko.id, [{ id: product.id, quantity: 2 }]);
    loginAs(seller.user);

    const cancelled = await cancelOrder(created.data!.orderId);
    const confirmed = await confirmOrder(created.data!.orderId);

    expect(cancelled.success).toBe(true);
    expect(confirmed.success).toBe(false);
    expect(await stockOf(product.id)).toBe(10);
  });

  it("penjual lain tidak bisa membatalkan", async () => {
    const seller = await seedSeller();
    const product = await seedProduct(seller.toko.id);
    const created = await order(seller.toko.id, [{ id: product.id, quantity: 1 }]);
    loginAs((await seedSeller()).user);

    const result = await cancelOrder(created.data!.orderId);

    expect(result.success).toBe(false);
  });
});

describe("getCartSnapshot", () => {
  it("hanya mengembalikan produk yang tampil ke publik, dengan harga akhir", async () => {
    const { toko } = await seedSeller();
    const unverified = await seedSeller({ verified: false });
    const visible = await seedProduct(toko.id, {
      price: 10_000,
      discount: 20,
      stock: 4,
    });
    const pending = await seedProduct(toko.id, { status: "Pending" });
    const hidden = await seedProduct(unverified.toko.id);

    const snapshot = await getCartSnapshot([
      visible.id,
      pending.id,
      hidden.id,
      "tidak-ada",
    ]);

    expect(snapshot).toEqual([
      {
        id: visible.id,
        price: 8_000,
        stock: 4,
        tokoId: toko.id,
        fulfillment: ["PICKUP"],
        deliveryNote: null,
      },
    ]);
  });

  it("baris dengan id komposit (productId::variantId) resolusi harga & stok dari varian", async () => {
    const { toko } = await seedSeller();
    const product = await seedProductWithVariants(toko.id, [
      { option1: "Merah", price: 15_000, stock: 5 },
      { option1: "Biru", price: 20_000, stock: 0 },
    ]);
    const [merah, biru] = product.variants;

    const snapshot = await getCartSnapshot([
      `${product.id}::${merah.id}`,
      `${product.id}::${biru.id}`,
      `${product.id}::tidak-ada`,
    ]);

    expect(snapshot).toEqual([
      {
        id: `${product.id}::${merah.id}`,
        price: 15_000,
        stock: 5,
        tokoId: toko.id,
        fulfillment: ["PICKUP"],
        deliveryNote: null,
      },
      {
        id: `${product.id}::${biru.id}`,
        price: 20_000,
        stock: 0,
        tokoId: toko.id,
        fulfillment: ["PICKUP"],
        deliveryNote: null,
      },
    ]);
  });
});

describe("konfirmasi diterima pembeli", () => {
  // pesanan sudah selesai di sisi penjual; pembeli opsional login
  const completedOrder = async (buyer?: { id: string; role: string }) => {
    const seller = await seedSeller();
    const product = await seedProduct(seller.toko.id);
    loginAs(buyer ?? null);
    const created = await order(seller.toko.id, [{ id: product.id, quantity: 1 }]);
    loginAs(seller.user);
    await confirmOrder(created.data!.orderId);
    loginAs(null);
    return prisma.order.findUniqueOrThrow({ where: { id: created.data!.orderId } });
  };

  it("penjual menyelesaikan pesanan: kunci link dibuat, belum dianggap diterima", async () => {
    const done = await completedOrder();

    expect(done.status).toBe("COMPLETED");
    expect(done.receiveToken).toBeTruthy();
    expect(done.receivedAt).toBeNull();
  });

  it("pembeli tamu bisa konfirmasi lewat link, dan konfirmasi ulang tetap aman", async () => {
    const done = await completedOrder();

    const first = await confirmReceivedByToken(done.receiveToken!);
    const again = await confirmReceivedByToken(done.receiveToken!);

    expect(first.success).toBe(true);
    expect(again.success).toBe(true);
    const saved = await prisma.order.findUniqueOrThrow({ where: { id: done.id } });
    expect(saved.receivedAt).not.toBeNull();
  });

  it("kunci yang salah atau pesanan belum selesai ditolak", async () => {
    expect((await confirmReceivedByToken(BAD_KEY)).success).toBe(false);

    const seller = await seedSeller();
    const product = await seedProduct(seller.toko.id);
    const pending = await order(seller.toko.id, [{ id: product.id, quantity: 1 }]);
    const saved = await prisma.order.findUniqueOrThrow({
      where: { id: pending.data!.orderId },
    });
    expect(saved.receiveToken).toBeNull();
  });

  it("pembeli login konfirmasi dari Pesanan saya, orang lain tidak bisa", async () => {
    const buyer = await seedBuyer();
    const done = await completedOrder(buyer);

    loginAs(await seedBuyer());
    expect((await confirmReceivedByBuyer(done.id)).success).toBe(false);

    loginAs(null);
    expect((await confirmReceivedByBuyer(done.id)).success).toBe(false);

    loginAs(buyer);
    expect((await confirmReceivedByBuyer(done.id)).success).toBe(true);
    expect((await confirmReceivedByBuyer(done.id)).success).toBe(false);
  });
});
