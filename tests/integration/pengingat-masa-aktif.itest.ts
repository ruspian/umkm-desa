import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, seedSeller } from "./harness";

const outbox: { to: string; subject: string; text: string }[] = [];

vi.mock("@/lib/mail", () => ({
  isMailConfigured: () => true,
  sendMail: async (mail: { to: string; subject: string; text: string }) => {
    outbox.push(mail);
    return true;
  },
}));

import { prisma } from "@/lib/prisma";
import { GET } from "@/app/api/cron/pengingat-masa-aktif/route";

const SECRET = "uji-rahasia-cron";
const day = 86_400_000;

const call = (secret?: string) =>
  GET(
    new Request("https://asli.test/api/cron/pengingat-masa-aktif", {
      headers: secret ? { authorization: `Bearer ${secret}` } : {},
    }) as never,
  );

beforeEach(() => {
  outbox.length = 0;
  process.env.CRON_SECRET = SECRET;
});

afterEach(() => {
  delete process.env.CRON_SECRET;
});

afterAll(async () => {
  await cleanup();
});

describe("GET /api/cron/pengingat-masa-aktif", () => {
  it("token salah atau tidak ada: ditolak, tidak ada email", async () => {
    const res = await call("salah");
    expect(res.status).toBe(401);

    const res2 = await call(undefined);
    expect(res2.status).toBe(401);
    expect(outbox).toHaveLength(0);
  });

  it("mengingatkan toko yang masa aktifnya habis dalam 3 hari, bukan yang lain", async () => {
    const segera = await seedSeller({ activeUntil: new Date(Date.now() + 2 * day) });
    const jauh = await seedSeller({ activeUntil: new Date(Date.now() + 10 * day) });
    const belumVerifikasi = await seedSeller({
      verified: false,
      activeUntil: new Date(Date.now() + day),
    });
    const tanpaBatas = await seedSeller({ activeUntil: null });

    const res = await call(SECRET);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.sent).toBe(1);

    const toEmails = outbox.map((m) => m.to);
    expect(toEmails).toContain(segera.user.email);
    expect(toEmails).not.toContain(jauh.user.email);
    expect(toEmails).not.toContain(belumVerifikasi.user.email);
    expect(toEmails).not.toContain(tanpaBatas.user.email);

    const updated = await prisma.toko.findUniqueOrThrow({ where: { id: segera.toko.id } });
    expect(updated.remindedActiveUntil?.getTime()).toBe(segera.toko.activeUntil!.getTime());
  });

  it("toko yang sama tidak diingatkan dua kali untuk tanggal yang sama", async () => {
    await seedSeller({ activeUntil: new Date(Date.now() + day) });

    await call(SECRET);
    outbox.length = 0;
    const second = await call(SECRET);

    expect((await second.json()).sent).toBe(0);
    expect(outbox).toHaveLength(0);
  });
});
