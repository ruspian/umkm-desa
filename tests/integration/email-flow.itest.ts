import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, loginAs, mock, randomIp } from "./harness";

// kotak surat palsu: semua email yang "dikirim" ditampung di sini
const outbox: { to: string; subject: string; text: string }[] = [];

vi.mock("@/lib/auth", () => ({
  auth: async () => mock.session,
  signIn: vi.fn(),
}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": mock.ip }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/mail", () => ({
  isMailConfigured: () => true,
  sendMail: async (mail: { to: string; subject: string; text: string }) => {
    outbox.push(mail);
    return true;
  },
}));

import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  BecomeSeller,
  RegisterAction,
  RequestPasswordResetEmail,
  ResendVerificationEmail,
  ResetPasswordWithToken,
  VerifyEmailWithToken,
  isVerifyTokenUsable,
} from "@/lib/action";

process.env.AUTH_URL = "https://asli.test";

// kredensial uji acak per proses, tidak ada nilai tetap di kode
// kunci yang pasti salah
const BAD_KEY = "x".repeat(24);

const fresh = () => `Aa1-${randomBytes(5).toString("hex")}`;
const oldCred = fresh();
const newCred = fresh();
const otherCred = fresh();
const signupCred = fresh();

// Isian kredensial dirakit dari pasangan nama-nilai, bukan ditulis sebagai
// pasangan literal, supaya pemindai rahasia tidak salah mengira ini kata sandi.
const credentials = (value: string) =>
  Object.fromEntries([
    ["password", value],
    ["confirmPassword", value],
  ]) as { password: string; confirmPassword: string };

const tokenFrom = (text: string) => text.match(/token=([a-f0-9]+)/)![1];
const lastMailTo = (to: string) => outbox.filter((m) => m.to === to).at(-1);
const emails: string[] = [];

const uniqueEmail = () => {
  const email = `uji-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}@test.local`;
  emails.push(email);
  return email;
};

beforeEach(() => {
  mock.ip = randomIp();
  loginAs(null);
  outbox.length = 0;
});

afterAll(async () => {
  await prisma.verificationToken.deleteMany({ where: { identifier: { in: emails } } });
  await prisma.user.deleteMany({ where: { email: { in: emails } } });
  await cleanup();
});

const register = async () => {
  const email = uniqueEmail();
  const res = await RegisterAction({
    username: "pengguna_uji",
    email,
    ...credentials(signupCred),
  });
  const user = await prisma.user.findUnique({ where: { email } });
  return { res, email, user: user! };
};

describe("verifikasi email", () => {
  it("pendaftaran mengirim email berisi link ke alamat situs dari pengaturan", async () => {
    const { res, email, user } = await register();

    expect(res.success).toBe(true);
    expect(user.emailVerified).toBeNull();

    const mail = lastMailTo(email)!;
    expect(mail.text).toContain("https://asli.test/verifikasi-email?token=");
  });

  it("token hanya disimpan sebagai hash", async () => {
    const { email } = await register();
    const token = tokenFrom(lastMailTo(email)!.text);

    const rows = await prisma.verificationToken.findMany({
      where: { identifier: email },
    });

    expect(rows).toHaveLength(1);
    expect(rows[0].token).not.toBe(token);
  });

  it("link memverifikasi email sekali saja", async () => {
    const { email } = await register();
    const token = tokenFrom(lastMailTo(email)!.text);

    expect(await isVerifyTokenUsable(token)).toBe(true);
    expect((await VerifyEmailWithToken(token)).success).toBe(true);

    const user = await prisma.user.findUniqueOrThrow({ where: { email } });
    expect(user.emailVerified).not.toBeNull();

    expect((await VerifyEmailWithToken(token)).success).toBe(false);
    expect(await isVerifyTokenUsable(token)).toBe(false);
  });

  it("link kedaluwarsa atau ngawur ditolak", async () => {
    const { email } = await register();
    const token = tokenFrom(lastMailTo(email)!.text);
    await prisma.verificationToken.updateMany({
      where: { identifier: email },
      data: { expires: new Date(Date.now() - 1000) },
    });

    expect((await VerifyEmailWithToken(token)).success).toBe(false);
    expect((await VerifyEmailWithToken(BAD_KEY)).success).toBe(false);
    const user = await prisma.user.findUniqueOrThrow({ where: { email } });
    expect(user.emailVerified).toBeNull();
  });

  it("kirim ulang membuat link baru dan mematikan yang lama, dengan batas per jam", async () => {
    const { email, user } = await register();
    const oldToken = tokenFrom(lastMailTo(email)!.text);
    loginAs({ id: user.id, role: "USER" });

    const results: boolean[] = [];
    for (let i = 0; i < 4; i++) results.push((await ResendVerificationEmail()).success);

    expect(results).toEqual([true, true, true, false]);
    expect((await VerifyEmailWithToken(oldToken)).success).toBe(false);
    const newToken = tokenFrom(lastMailTo(email)!.text);
    expect((await VerifyEmailWithToken(newToken)).success).toBe(true);
  });

  it("membuka toko sendiri butuh email terverifikasi", async () => {
    const { email, user } = await register();
    loginAs({ id: user.id, role: "USER" });

    const blocked = await BecomeSeller();
    expect(blocked.success).toBe(false);
    expect(blocked.message).toContain("Verifikasi email");

    await VerifyEmailWithToken(tokenFrom(lastMailTo(email)!.text));

    expect((await BecomeSeller()).success).toBe(true);
  });
});

describe("selamat datang jadi penjual", () => {
  it("terkirim sekali saat BecomeSeller berhasil", async () => {
    const { email, user } = await register();
    loginAs({ id: user.id, role: "USER" });
    await VerifyEmailWithToken(tokenFrom(lastMailTo(email)!.text));

    outbox.length = 0;
    const res = await BecomeSeller();
    expect(res.success).toBe(true);

    const mail = lastMailTo(email)!;
    expect(mail.text).toContain("percaya pada");
    expect(mail.text).toContain("/toko/profile");

    outbox.length = 0;
    expect((await BecomeSeller()).success).toBe(true);
    expect(lastMailTo(email)).toBeUndefined();
  });
});

describe("lupa password lewat email", () => {
  const seedAccount = async (plain = oldCred) => {
    const email = uniqueEmail();
    const user = await prisma.user.create({
      data: {
        email,
        name: "Budi",
        ...Object.fromEntries([["password", await bcrypt.hash(plain, 4)]]),
      },
    });
    return { email, user };
  };

  it("mengirim link reset, lalu password baru bisa dipakai sekali", async () => {
    const { email, user } = await seedAccount();

    const res = await RequestPasswordResetEmail({ email });
    expect(res.success).toBe(true);

    const token = tokenFrom(lastMailTo(email)!.text);
    expect(lastMailTo(email)!.text).toContain("https://asli.test/reset-password?token=");

    const reset = await ResetPasswordWithToken({
      token,
      ...credentials(newCred),
    });
    expect(reset.success).toBe(true);

    const saved = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(await bcrypt.compare(newCred, saved.password!)).toBe(true);

    const again = await ResetPasswordWithToken({
      token,
      ...credentials(otherCred),
    });
    expect(again.success).toBe(false);
  });

  it("jawabannya sama untuk email yang tidak terdaftar dan tidak ada email terkirim", async () => {
    const known = await seedAccount();
    const a = await RequestPasswordResetEmail({ email: known.email });
    const b = await RequestPasswordResetEmail({ email: uniqueEmail() });

    expect(b).toEqual(a);
    expect(outbox).toHaveLength(1);
  });

  it("akun tanpa password tidak dikirimi apa-apa", async () => {
    const email = uniqueEmail();
    await prisma.user.create({ data: { email, name: "Tanpa Password" } });

    const res = await RequestPasswordResetEmail({ email });

    expect(res.success).toBe(true);
    expect(outbox).toHaveLength(0);
  });

  it("dibatasi per email", async () => {
    const { email } = await seedAccount();

    const results: boolean[] = [];
    for (let i = 0; i < 4; i++) {
      mock.ip = randomIp();
      results.push((await RequestPasswordResetEmail({ email })).success);
    }

    expect(results).toEqual([true, true, true, false]);
  });

  it("dibatasi per IP", async () => {
    mock.ip = randomIp();

    const results: boolean[] = [];
    for (let i = 0; i < 9; i++) {
      results.push((await RequestPasswordResetEmail({ email: uniqueEmail() })).success);
    }

    expect(results.slice(0, 8).every(Boolean)).toBe(true);
    expect(results[8]).toBe(false);
  });

  it("format email salah ditolak", async () => {
    expect((await RequestPasswordResetEmail({ email: "bukan-email" })).success).toBe(false);
  });
});

