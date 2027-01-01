import { beforeEach, describe, expect, it } from "vitest";
import { useCart } from "@/store/cart";
import type { CartItem } from "@/types/cart";

const item = (over: Partial<CartItem> = {}): CartItem => ({
  id: "p1",
  productId: "p1",
  name: "Keripik",
  price: 10000,
  image: "x.jpg",
  tokoName: "Toko A",
  tokoWa: "6281",
  quantity: 1,
  stock: 2,
  tokoId: "t1",
  ...over,
});

beforeEach(() => {
  useCart.setState({ items: [], buyer: { name: "", whatsapp: "" } });
});

describe("keranjang", () => {
  it("tidak menambah melebihi stok", () => {
    const { addItem } = useCart.getState();
    expect(addItem(item())).toBe("added");
    expect(addItem(item())).toBe("added");
    expect(addItem(item())).toBe("max");
    expect(useCart.getState().items[0].quantity).toBe(2);
  });

  it("tombol tambah jumlah berhenti di stok, kurang berhenti di 1", () => {
    useCart.setState({ items: [item({ quantity: 2 })] });
    useCart.getState().updateQuantity("p1", "plus");
    expect(useCart.getState().items[0].quantity).toBe(2);
    useCart.getState().updateQuantity("p1", "minus");
    useCart.getState().updateQuantity("p1", "minus");
    expect(useCart.getState().items[0].quantity).toBe(1);
  });

  it("sinkron: harga dan stok diperbarui, jumlah dipotong, produk hilang dibuang", () => {
    useCart.setState({
      items: [
        item({ id: "p1", quantity: 5, stock: 9 }),
        item({ id: "p2", name: "Kopi" }),
        item({ id: "p3", name: "Teh" }),
      ],
    });

    const removed = useCart.getState().syncItems([
      { id: "p1", price: 12000, stock: 3 },
      { id: "p3", price: 5000, stock: 0 },
    ]);

    const { items } = useCart.getState();
    expect(removed.sort()).toEqual(["Kopi", "Teh"]);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ id: "p1", price: 12000, stock: 3, quantity: 3 });
  });
});
