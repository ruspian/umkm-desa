import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../workers/failover/worker.js";

const PUBLIC = "https://aslisini.my.id";
const BACKUP = "https://umkm-desa-nine.vercel.app";

const fetchMock = vi.fn<(request: Request, init?: RequestInit) => Promise<Response>>();

const run = (request: Request, env?: { BACKUP_ORIGIN?: string }) =>
  worker.fetch(request, env);

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("failover worker", () => {
  it("memakai server utama selama sehat", async () => {
    fetchMock.mockResolvedValueOnce(new Response("dari proxmox", { status: 200 }));

    const res = await run(new Request(`${PUBLIC}/produk`));

    expect(res.status).toBe(200);
    expect(await res.text()).toBe("dari proxmox");
    expect(res.headers.get("x-served-by")).toBe("proxmox");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("pindah ke Vercel saat tunnel mati (530) dan menjaga path serta query", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response("error code: 1033", { status: 530 }))
      .mockResolvedValueOnce(new Response("dari vercel", { status: 200 }));

    const res = await run(new Request(`${PUBLIC}/produk?search=kopi&page=2`));

    expect(res.status).toBe(200);
    expect(await res.text()).toBe("dari vercel");
    expect(res.headers.get("x-served-by")).toBe("vercel");

    const backup = fetchMock.mock.calls[1][0];
    expect(backup.url).toBe(`${BACKUP}/produk?search=kopi&page=2`);
    expect(backup.headers.get("x-forwarded-host")).toBe("aslisini.my.id");
  });

  it("pindah ke Vercel saat koneksi ke server utama putus (permintaan baca)", async () => {
    fetchMock
      .mockRejectedValueOnce(new TypeError("network"))
      .mockResolvedValueOnce(new Response("dari vercel"));

    const res = await run(new Request(`${PUBLIC}/`));

    expect(res.headers.get("x-served-by")).toBe("vercel");
  });

  it("pindah ke Vercel untuk 504 pada permintaan baca", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response("", { status: 504 }))
      .mockResolvedValueOnce(new Response("ok"));

    const res = await run(new Request(`${PUBLIC}/mitra`));

    expect(res.headers.get("x-served-by")).toBe("vercel");
  });

  it("tidak pindah untuk error aplikasi (500) supaya bug tidak tertutup", async () => {
    fetchMock.mockResolvedValueOnce(new Response("bug", { status: 500 }));

    const res = await run(new Request(`${PUBLIC}/produk`));

    expect(res.status).toBe(500);
    expect(res.headers.get("x-served-by")).toBe("proxmox");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("mengulang POST ke Vercel dengan isi yang sama kalau server utama pasti tidak terjangkau", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response("", { status: 530 }))
      .mockResolvedValueOnce(new Response("tersimpan", { status: 200 }));

    const res = await run(
      new Request(`${PUBLIC}/api/auth/callback/credentials`, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: "email=a%40b.id&langkah=1",
      }),
    );

    expect(res.headers.get("x-served-by")).toBe("vercel");
    const backup = fetchMock.mock.calls[1][0];
    expect(backup.method).toBe("POST");
    expect(backup.headers.get("content-type")).toBe("application/x-www-form-urlencoded");
    expect(await backup.text()).toBe("email=a%40b.id&langkah=1");
  });

  it("tidak mengulang POST untuk 504 karena bisa saja sudah diproses", async () => {
    fetchMock.mockResolvedValueOnce(new Response("", { status: 504 }));

    const res = await run(new Request(`${PUBLIC}/pesan`, { method: "POST", body: "x" }));

    expect(res.status).toBe(504);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("tidak mengulang POST kalau koneksi putus di tengah jalan", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("network"));

    const res = await run(new Request(`${PUBLIC}/pesan`, { method: "POST", body: "x" }));

    expect(res.status).toBe(502);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("mengembalikan pengalihan Vercel ke domain publik", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response("", { status: 530 }))
      .mockResolvedValueOnce(
        new Response(null, {
          status: 307,
          headers: { location: `${BACKUP}/login?next=%2Ftoko#a` },
        }),
      );

    const res = await run(new Request(`${PUBLIC}/toko`));

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(`${PUBLIC}/login?next=%2Ftoko#a`);
  });

  it("membiarkan pengalihan ke situs lain", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response("", { status: 530 }))
      .mockResolvedValueOnce(
        new Response(null, {
          status: 302,
          headers: { location: "https://wa.me/6281234567890" },
        }),
      );

    const res = await run(new Request(`${PUBLIC}/keluar`));

    expect(res.headers.get("location")).toBe("https://wa.me/6281234567890");
  });

  it("memakai BACKUP_ORIGIN dari variabel Worker", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response("", { status: 530 }))
      .mockResolvedValueOnce(new Response("ok"));

    await run(new Request(`${PUBLIC}/faq`), { BACKUP_ORIGIN: "https://cadangan.example.com/" });

    expect(fetchMock.mock.calls[1][0].url).toBe("https://cadangan.example.com/faq");
  });

  it("menampilkan halaman maaf kalau kedua server mati", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response("", { status: 530 }))
      .mockRejectedValueOnce(new TypeError("network"));

    const res = await run(new Request(`${PUBLIC}/`));

    expect(res.status).toBe(503);
    expect(res.headers.get("content-type")).toContain("text/html");
    expect(res.headers.get("x-served-by")).toBe("failover-worker");
    expect(await res.text()).toContain("Mohon maaf");
  });
});
