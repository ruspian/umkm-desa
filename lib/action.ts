"use server";

import { pickClientIp } from "./client-ip";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";
import { headers } from "next/headers";
import { Prisma, Role, StatusProduct } from "@prisma/client";
import { Register } from "@/types/register";
import { CloudinaryDelete } from "@/types/cloudinary";
import { ProductType } from "@/types/product";
import { auth, signIn } from "./auth";
import slugify from "slugify";
import { revalidatePath } from "next/cache";
import { TokoType } from "@/types/toko";
import { SettingAlamatUser, UserFormInput, Users } from "@/types/user";
import { ProfilAdminType, SecurityType, UmumType } from "@/types/web.config";
import { OrderItem } from "@/types/order";
import {
  addressSchema,
  createOrderSchema,
  createUserSchema,
  forgotPasswordSchema,
  EXTEND_DAY_OPTIONS,
  editProductSchema,
  loginSchema,
  productSchema,
  type ProductVariantItem,
  profileSchema,
  registerSchema,
  resetPasswordSchema,
  securitySchema,
  STATUS_PRODUCT_VALUES,
  storedOrderItemsSchema,
  tokoLimitSchema,
  tokoSchema,
  webConfigSchema,
} from "./zod";
import { AuthError } from "next-auth";
import { getWebConfig, WEB_CONFIG_ID } from "./config";
import { hargaAkhir } from "./discount";
import {
  chooseFulfillment,
  normalizeFulfillment,
  type Fulfillment,
} from "./fulfillment";
import { normalizeWa } from "./wa";
import { uniqueTokoSlug } from "./toko-slug";
import { isMailConfigured, sendMail } from "./mail";
import {
  resetPasswordEmail,
  sellerWelcomeEmail,
  verificationEmail,
} from "./mail-templates";
import { getBaseUrl } from "./base-url";
import { getSiteSettings } from "./site-settings";
import {
  effectiveProductLimit,
  extendFrom,
  publicTokoWhere,
} from "./toko-status";
import {
  destroyByPublicId,
  destroyByUrlQuietly,
  extractPublicId,
  sanitizeFolder,
  signUploadParams,
  UPLOAD_FOLDER_ROOT,
} from "./cloudinary-server";
import { isRateLimited, recordAttempt } from "./rate-limit";
import {
  MAX_PENDING_PER_BUYER,
  ORDER_MAX_PER_IP,
  ORDER_MAX_PER_WA,
  ORDER_WINDOW_MS,
  isOrderExpired,
  orderCode,
  orderExpiryCutoff,
} from "./order";

// ---------------------------------------------------------------------------
// Catatan: semua fungsi yang di-export dari file ini menjadi endpoint publik
// (bisa dipanggil siapa saja yang tahu id action-nya). Karena itu SETIAP
// fungsi harus mengecek sesi dan hak aksesnya sendiri.
// ---------------------------------------------------------------------------

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_PER_EMAIL = 30;
const UPLOAD_WINDOW_MS = 10 * 60 * 1000;
const UPLOAD_DAY_MS = 24 * 60 * 60 * 1000;
const UPLOAD_MAX_PER_USER_DAY = 60;
const UPLOAD_MAX_PER_IP_HOUR = 60;
const UPLOAD_IP_WINDOW_MS = 60 * 60 * 1000;
const REGISTER_WINDOW_MS = 60 * 60 * 1000;

class ActionError extends Error {}

const SERVER_ERROR = "Kesalahan pada server!";

// fungsi cek verifikasi toko
const checkTokoVerified = async (userId: string) => {
  const toko = await prisma.toko.findUnique({
    where: { userId },
    select: { isVerified: true, id: true },
  });
  return toko?.isVerified ? toko.id : null;
};

// slug unik: nama + 6 karakter acak (16 juta kemungkinan, bukan 1000)
const makeSlug = (name: string) => {
  const base = slugify(name, { lower: true, strict: true }) || "item";
  return `${base}-${randomBytes(3).toString("hex")}`;
};

// password sementara tanpa karakter yang mirip (0/O, 1/l/I)
const TEMP_PASSWORD_ALPHABET =
  "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const generateTempPassword = (length = 10) =>
  Array.from(
    randomBytes(length),
    (byte) => TEMP_PASSWORD_ALPHABET[byte % TEMP_PASSWORD_ALPHABET.length],
  ).join("");

const getClientIp = async () => {
  const h = await headers();
  return pickClientIp((name) => h.get(name), process.env.TRUSTED_IP_HEADER);
};

// Gambar boleh dihapus kalau tidak dipakai siapa pun, atau dipakai milik
// sendiri. Admin boleh menghapus apa saja.
const canManageAsset = async (
  publicId: string,
  userId: string,
  role: Role,
) => {
  if (role === "ADMIN") return true;

  const needle = `%/${publicId}.%`;

  // images sekarang array (bukan satu kolom teks), jadi dicek via unnest
  // di SQL mentah -- filter Prisma biasa (contains) tidak jalan di array.
  const [productOwners, toko, user] = await Promise.all([
    prisma.$queryRaw<{ userId: string }[]>`
      SELECT DISTINCT t."userId" AS "userId"
      FROM "Product" p
      JOIN "Toko" t ON t.id = p."tokoId"
      WHERE EXISTS (SELECT 1 FROM unnest(p.images) img WHERE img LIKE ${needle})
    `,
    prisma.toko.findFirst({
      where: { logo: { contains: needle.slice(1, -1) } },
      select: { userId: true },
    }),
    prisma.user.findFirst({
      where: { image: { contains: needle.slice(1, -1) } },
      select: { id: true },
    }),
  ]);

  const owners = [
    ...productOwners.map((p) => p.userId),
    toko?.userId,
    user?.id,
  ].filter((id): id is string => !!id);

  return owners.length === 0 || owners.includes(userId);
};

// hapus gambar hanya kalau belum dipakai data mana pun (upload yang batal)
const deleteImageIfUnreferenced = async (url: string) => {
  const publicId = extractPublicId(url);
  if (!publicId) return;

  const needle = `%/${publicId}.%`;
  const [productRows, toko, user] = await Promise.all([
    prisma.$queryRaw<{ id: string }[]>`
      SELECT p.id FROM "Product" p
      WHERE EXISTS (SELECT 1 FROM unnest(p.images) img WHERE img LIKE ${needle})
      LIMIT 1
    `,
    prisma.toko.findFirst({ where: { logo: { contains: needle.slice(1, -1) } } }),
    prisma.user.findFirst({ where: { image: { contains: needle.slice(1, -1) } } }),
  ]);

  if (productRows.length === 0 && !toko && !user) await destroyByUrlQuietly(url);
};

// ---------------------------------------------------------------------------
// Akun
// ---------------------------------------------------------------------------

const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // link verifikasi berlaku 24 jam
const EMAIL_WINDOW_MS = 60 * 60 * 1000;
const RESEND_VERIFY_MAX = 3;
const FORGOT_MAX_PER_EMAIL = 3;
const FORGOT_MAX_PER_IP = 8;

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

// Kirim email verifikasi. Link memakai alamat situs dari pengaturan (bukan dari
// header request) supaya tidak bisa dibelokkan ke domain lain.
const sendVerificationEmail = async (user: {
  id: string;
  name: string | null;
  email: string;
}) => {
  if (!isMailConfigured()) return false;

  const token = randomBytes(32).toString("hex");

  // hanya satu link aktif per email; link lama otomatis tidak berlaku
  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { identifier: user.email } }),
    prisma.verificationToken.create({
      data: {
        identifier: user.email,
        token: hashToken(token),
        expires: new Date(Date.now() + VERIFY_TOKEN_TTL_MS),
      },
    }),
  ]);

  const { siteName } = await getSiteSettings();
  const mail = verificationEmail({
    siteName,
    name: user.name ?? "pengguna",
    url: `${getBaseUrl()}/verifikasi-email?token=${token}`,
  });

  return sendMail({ to: user.email, ...mail });
};

// Pengguna yang login meminta email verifikasi dikirim ulang
export const ResendVerificationEmail = async () => {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return { success: false, message: "Silakan masuk dulu." };
    }

    if (!isMailConfigured()) {
      return { success: false, message: "Pengiriman email belum diatur admin." };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, name: true, email: true, emailVerified: true },
    });

    if (!user?.email) return { success: false, message: "Akun tidak ditemukan." };
    if (user.emailVerified) {
      return { success: true, message: "Email kamu sudah terverifikasi." };
    }

    const key = `verify:user:${user.id}`;
    if (await isRateLimited(key, RESEND_VERIFY_MAX)) {
      return {
        success: false,
        message: "Terlalu sering meminta email. Coba lagi satu jam lagi.",
      };
    }
    await recordAttempt(key, EMAIL_WINDOW_MS);

    const sent = await sendVerificationEmail({ ...user, email: user.email });

    return sent
      ? { success: true, message: "Email verifikasi dikirim. Cek kotak masuk dan folder spam." }
      : { success: false, message: "Email gagal dikirim. Coba lagi nanti." };
  } catch (error) {
    console.error("gagal kirim ulang verifikasi:", error);
    return { success: false, message: SERVER_ERROR };
  }
};

// Halaman /verifikasi-email: apakah link masih berlaku?
export const isVerifyTokenUsable = async (token: string) => {
  if (!token || token.length > 128) return false;

  const row = await prisma.verificationToken.findUnique({
    where: { token: hashToken(token) },
    select: { expires: true },
  });

  return !!row && row.expires > new Date();
};

// Pengguna menekan tombol verifikasi di halaman /verifikasi-email. Dipisah dari
// membuka link supaya pemindai link di aplikasi email tidak memakainya duluan.
export const VerifyEmailWithToken = async (token: string) => {
  const INVALID = "Link verifikasi tidak valid atau sudah kedaluwarsa.";

  try {
    if (!token || token.length > 128) return { success: false, message: INVALID };

    const tokenHash = hashToken(token);

    await prisma.$transaction(async (tx) => {
      const row = await tx.verificationToken.findUnique({
        where: { token: tokenHash },
      });

      if (!row || row.expires <= new Date()) throw new ActionError(INVALID);

      // hanya satu request yang bisa memakai link ini
      const used = await tx.verificationToken.deleteMany({
        where: { token: tokenHash },
      });
      if (used.count !== 1) throw new ActionError(INVALID);

      await tx.user.updateMany({
        where: { email: row.identifier, emailVerified: null },
        data: { emailVerified: new Date() },
      });
    });

    return { success: true, message: "Email berhasil diverifikasi!" };
  } catch (error) {
    if (error instanceof ActionError) {
      return { success: false, message: error.message };
    }

    console.error("gagal verifikasi email:", error);
    return { success: false, message: SERVER_ERROR };
  }
};

// Pengguna yang lupa kata sandinya meminta link reset ke email. Jawabannya selalu sama
// (ada atau tidaknya akun tidak boleh bisa ditebak dari sini).
export const RequestPasswordResetEmail = async (data: { email: string }) => {
  const GENERIC = {
    success: true,
    message:
      "Kalau email itu terdaftar, link reset password sudah dikirim. Cek kotak masuk dan folder spam.",
  };

  try {
    if (!isMailConfigured()) {
      return {
        success: false,
        message: "Pengiriman email belum diatur. Hubungi admin.",
      };
    }

    const validated = forgotPasswordSchema.safeParse(data);

    if (!validated.success) {
      return { success: false, message: validated.error.issues[0].message };
    }

    const { email } = validated.data;
    const ipKey = `forgot:ip:${await getClientIp()}`;
    const emailKey = `forgot:email:${email}`;

    if (
      (await isRateLimited(ipKey, FORGOT_MAX_PER_IP)) ||
      (await isRateLimited(emailKey, FORGOT_MAX_PER_EMAIL))
    ) {
      return {
        success: false,
        message: "Terlalu banyak permintaan. Coba lagi satu jam lagi.",
      };
    }

    await Promise.all([
      recordAttempt(ipKey, EMAIL_WINDOW_MS),
      recordAttempt(emailKey, EMAIL_WINDOW_MS),
    ]);

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, password: true },
    });

    // akun tanpa password (mis. dibuat lewat penyedia login lain) tidak bisa direset
    if (!user?.password) return GENERIC;

    const { token } = await issuePasswordResetToken(user.id);
    const { siteName } = await getSiteSettings();
    const mail = resetPasswordEmail({
      siteName,
      name: user.name ?? "pengguna",
      url: `${getBaseUrl()}/reset-password?token=${token}`,
    });

    await sendMail({ to: email, ...mail });

    return GENERIC;
  } catch (error) {
    console.error("gagal kirim email reset password:", error);
    return { success: false, message: SERVER_ERROR };
  }
};

// fungsi register akun
export const RegisterAction = async (data: Register) => {
  const validatedFields = registerSchema.safeParse(data);

  if (!validatedFields.success) {
    return {
      success: false,
      message: validatedFields.error.issues[0].message,
    };
  }

  const config = await getWebConfig();
  if (!config.isOpenRegistration) {
    return {
      success: false,
      message: "Pendaftaran akun baru sedang ditutup.",
    };
  }

  const ipKey = `register:${await getClientIp()}`;
  if (await isRateLimited(ipKey, 5)) {
    return {
      success: false,
      message: "Terlalu banyak pendaftaran, coba lagi nanti.",
    };
  }

  const { username, email, password } = validatedFields.data;

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return {
        message: "Email sudah digunakan!",
        success: false,
      };
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const created = await prisma.user.create({
      data: {
        name: username,
        email,
        password: hashedPassword,
        role: Role.USER,
      },
    });

    await recordAttempt(ipKey, REGISTER_WINDOW_MS);

    // gagal kirim email tidak menggagalkan pendaftaran; pengguna bisa kirim ulang
    const verificationSent = await sendVerificationEmail({
      id: created.id,
      name: username,
      email,
    });

    return {
      message: verificationSent
        ? "Registrasi berhasil! Cek email kamu untuk verifikasi."
        : "Registrasi berhasil!",
      success: true,
    };
  } catch (error) {
    console.error("gagal registrasi user:", error);

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          message: "Email sudah digunakan!",
          success: false,
        };
      }
    }

    return {
      message: SERVER_ERROR,
      success: false,
    };
  }
};

// fungsi login akun
export const LoginAction = async (data: unknown) => {
  // Validasi Input pake Zod
  const validatedFields = loginSchema.safeParse(data);

  if (!validatedFields.success) {
    return {
      success: false,
      message: validatedFields.error.issues[0].message,
    };
  }

  const { email, password } = validatedFields.data;

  // Batasi percobaan login. Kunci email+IP (5x) menahan tebak password dari
  // satu tempat tanpa membuat orang lain bisa mengunci akun korban. Batas per
  // email saja (30x) menahan tebakan yang disebar lewat banyak IP.
  const ip = await getClientIp();
  const emailKey = `login:email:${email}`;
  const emailIpKey = `login:email-ip:${email}:${ip}`;
  const ipKey = `login:ip:${ip}`;

  if (
    (await isRateLimited(emailIpKey, 5)) ||
    (await isRateLimited(emailKey, LOGIN_MAX_PER_EMAIL)) ||
    (await isRateLimited(ipKey, 20))
  ) {
    return {
      success: false,
      message: "Terlalu banyak percobaan login. Coba lagi 15 menit lagi.",
    };
  }

  try {
    // Login Auth.js
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/", // arahkan kembali ke halaman utama
    });

    return { success: true, message: "Login Berhasil!" };
  } catch (error) {
    // Handle Error dari Auth.js
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          await Promise.all([
            recordAttempt(emailIpKey, LOGIN_WINDOW_MS),
            recordAttempt(emailKey, LOGIN_WINDOW_MS),
            recordAttempt(ipKey, LOGIN_WINDOW_MS),
          ]);
          return {
            success: false,
            message: "Email atau Password salah!",
          };
        default:
          return { success: false, message: "Ada masalah pada server login." };
      }
    }

    // redirect sukses dari signIn dilempar ke framework
    throw error;
  }
};

// fungsi ganti role user
export const ChangeUserRole = async (userId: string, role: Role) => {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
      return {
        message: "Akses ditolak, Silahkan Login!",
        success: false,
      };
    }

    if (!role || !Object.values(Role).includes(role)) {
      return {
        message: "Pilih role terlebih dahulu!",
        success: false,
      };
    }

    // jangan ubah role admin yang sedang login
    if (session.user.id === userId) {
      return {
        message: "Anda tidak dapat mengubah role anda sendiri!",
        success: false,
      };
    }

    await prisma.user.update({
      where: { id: userId },
      data: { role },
    });

    revalidatePath("/admin/users");

    return {
      message: "Role berhasil diubah!",
      success: true,
    };
  } catch (error) {
    console.error("gagal ganti role user:", error);
    return {
      message: SERVER_ERROR,
      success: false,
    };
  }
};

// fungsi buat user baru (admin). Password acak dibuat server dan hanya
// ditampilkan sekali ke admin supaya bisa diberikan ke pemilik akun.
export const CreateNewUser = async (data: UserFormInput) => {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
      return {
        message: "Akses ditolak, Silahkan Login!",
        success: false,
      };
    }

    const validated = createUserSchema.safeParse(data);

    if (!validated.success) {
      return {
        message: validated.error.issues[0].message,
        success: false,
      };
    }

    const { name, email, role } = validated.data;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return {
        message: "Email sudah terpakai, gunakan email lain!",
        success: false,
      };
    }

    const tempPassword = generateTempPassword();
    const hashedPassword = await bcrypt.hash(tempPassword, 12);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
      },
      select: { id: true, name: true, email: true, role: true },
    });

    revalidatePath("/admin/users");

    return {
      message: "User berhasil dibuat!",
      success: true,
      data: newUser,
      tempPassword,
    };
  } catch (error) {
    console.error("gagal menambahkan pengguna:", error);

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          message: "Email sudah terpakai, gunakan email lain!",
          success: false,
        };
      }
    }

    return {
      message: SERVER_ERROR,
      success: false,
    };
  }
};

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // link berlaku 1 jam
const RESET_WINDOW_MS = 15 * 60 * 1000;

const hashResetToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

// alamat situs dari request, supaya link benar di setiap instance/domain
const getOrigin = async () => {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";

  return host ? `${proto}://${host}` : (process.env.AUTH_URL ?? "");
};

// Buat token reset baru untuk user; hanya satu link aktif per user, link lama
// otomatis tidak berlaku. Yang disimpan hanya hash-nya.
const issuePasswordResetToken = async (userId: string) => {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

  await prisma.$transaction([
    prisma.passwordResetToken.deleteMany({ where: { userId } }),
    prisma.passwordResetToken.create({
      data: { userId, tokenHash: hashResetToken(token), expiresAt },
    }),
  ]);

  return { token, expiresAt };
};

// Admin membuat link reset password sekali pakai untuk user yang lupa password.
// Admin tidak pernah tahu password baru; user sendiri yang memilihnya.
export const CreatePasswordResetLink = async (userId: string) => {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
      return {
        message: "Akses ditolak, Silahkan Login!",
        success: false,
      };
    }

    if (!userId) {
      return { message: "Pilih user terlebih dahulu!", success: false };
    }

    if (session.user.id === userId) {
      return {
        message: "Ubah password anda sendiri lewat menu pengaturan.",
        success: false,
      };
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, whatsapp: true },
    });

    if (!user) {
      return { message: "User tidak ditemukan!", success: false };
    }

    const { token, expiresAt } = await issuePasswordResetToken(user.id);

    return {
      message: "Link reset password dibuat.",
      success: true,
      url: `${await getOrigin()}/reset-password?token=${token}`,
      expiresAt: expiresAt.toISOString(),
      whatsapp: normalizeWa(user.whatsapp),
      name: user.name ?? "pengguna",
    };
  } catch (error) {
    console.error("gagal membuat link reset password:", error);

    return {
      message: SERVER_ERROR,
      success: false,
    };
  }
};

// Dipakai halaman /reset-password: apakah link masih bisa dipakai?
export const isResetTokenUsable = async (token: string) => {
  if (!token || token.length > 128) return false;

  const row = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashResetToken(token) },
    select: { usedAt: true, expiresAt: true },
  });

  return !!row && !row.usedAt && row.expiresAt > new Date();
};

// User memilih password baru lewat link dari admin
export const ResetPasswordWithToken = async (data: {
  token: string;
  password: string;
  confirmPassword: string;
}) => {
  const INVALID = "Link reset tidak valid atau sudah kedaluwarsa.";

  try {
    const ipKey = `reset:ip:${await getClientIp()}`;
    if (await isRateLimited(ipKey, 10)) {
      return {
        success: false,
        message: "Terlalu banyak percobaan. Coba lagi 15 menit lagi.",
      };
    }

    const validated = resetPasswordSchema.safeParse(data);

    if (!validated.success) {
      return {
        success: false,
        message: validated.error.issues[0].message,
      };
    }

    const { token, password } = validated.data;
    const tokenHash = hashResetToken(token);

    const row = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true },
    });

    if (!row) {
      await recordAttempt(ipKey, RESET_WINDOW_MS);
      return { success: false, message: INVALID };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.$transaction(async (tx) => {
      // tandai terpakai secara atomik: hanya satu request yang bisa menang
      const claimed = await tx.passwordResetToken.updateMany({
        where: { id: row.id, usedAt: null, expiresAt: { gt: new Date() } },
        data: { usedAt: new Date() },
      });

      if (claimed.count !== 1) throw new ActionError(INVALID);

      await tx.user.update({
        where: { id: row.userId },
        data: { password: passwordHash, passwordChangedAt: new Date() },
      });

      // buang sisa token user ini
      await tx.passwordResetToken.deleteMany({
        where: { userId: row.userId },
      });
    });

    return {
      success: true,
      message: "Password berhasil diubah. Silakan login dengan password baru.",
    };
  } catch (error) {
    if (error instanceof ActionError) {
      return { success: false, message: error.message };
    }

    console.error("gagal reset password:", error);
    return { success: false, message: SERVER_ERROR };
  }
};

// fungsi hapus user
export const DeleteUser = async (id: string) => {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
      return {
        message: "Akses ditolak, Silahkan Login!",
        success: false,
      };
    }

    if (!id) {
      return {
        message: "Pilih user terlebih dahulu!",
        success: false,
      };
    }

    if (session.user.id === id) {
      return {
        message: "Anda tidak dapat menghapus diri sendiri!",
        success: false,
      };
    }

    // kumpulkan gambar sebelum datanya hilang
    const target = await prisma.user.findUnique({
      where: { id },
      select: {
        image: true,
        toko: {
          select: {
            logo: true,
            products: { select: { images: true } },
          },
        },
      },
    });

    if (!target) {
      return { message: "User tidak ditemukan!", success: false };
    }

    await prisma.user.delete({ where: { id } });

    // bersih-bersih gambar setelah data terhapus (gagal pun tidak masalah)
    const urls = [
      target.image,
      target.toko?.logo,
      ...(target.toko?.products.flatMap((p) => p.images) ?? []),
    ];
    await Promise.all(urls.map((url) => destroyByUrlQuietly(url)));

    revalidatePath("/admin/users");

    return {
      message: "User berhasil dihapus!",
      success: true,
    };
  } catch (error) {
    console.error("gagal menghapus user:", error);
    return {
      message: SERVER_ERROR,
      success: false,
    };
  }
};

// fungsi ubah detail user setting
export const SaveGeneralSettingUser = async (data: Users) => {
  try {
    const session = await auth();

    if (!session?.user) {
      return {
        message: "Akses ditolak, Silahkan Login!",
        success: false,
      };
    }

    if (session.user.id !== data.id) {
      return {
        message: "Anda tidak memiliki izin untuk mengubah data ini!",
        success: false,
      };
    }

    const validated = profileSchema.safeParse(data);

    if (!validated.success) {
      return {
        message: validated.error.issues[0].message,
        success: false,
      };
    }

    const { name, email, image } = validated.data;
    const id = session.user.id;

    const existingEmail = await prisma.user.findUnique({
      where: { email },
    });

    // jika email sudah dipakai user lain maka tolak
    if (existingEmail && existingEmail.id !== id) {
      return {
        message: "Email sudah terdaftar!",
        success: false,
      };
    }

    const before = await prisma.user.findUnique({
      where: { id },
      select: { image: true, email: true },
    });

    // email baru belum terbukti milik user ini, jadi verifikasinya diulang
    const emailChanged = before?.email !== email;

    const saveUser = await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        image: image || null,
        ...(emailChanged ? { emailVerified: null } : {}),
      },
      select: { id: true, name: true, email: true, image: true },
    });

    if (before?.image && before.image !== saveUser.image) {
      await destroyByUrlQuietly(before.image);
    }

    revalidatePath("/setting");
    revalidatePath("/admin/users");

    return {
      message: "Berhasil menyimpan data!",
      success: true,
      data: saveUser,
    };
  } catch (error) {
    console.error("GAGAL UPDATE DATA USER: ", error);

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          message: "Email sudah terdaftar!",
          success: false,
        };
      }
    }

    return {
      message: SERVER_ERROR,
      success: false,
    };
  }
};

// fungsi tambahkan alamat user dan no hp
export const SaveAddressSettingUser = async (data: SettingAlamatUser) => {
  try {
    const session = await auth();

    if (!session?.user) {
      return {
        message: "Akses ditolak, Silahkan Login!",
        success: false,
      };
    }

    if (session.user.id !== data.id) {
      return {
        message: "Anda tidak memiliki izin untuk mengubah data ini!",
        success: false,
      };
    }

    const validated = addressSchema.safeParse(data);

    if (!validated.success) {
      return {
        message: validated.error.issues[0].message,
        success: false,
      };
    }

    const { alamat, whatsapp } = validated.data;

    const saveAddress = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        alamat: alamat || null,
        whatsapp: whatsapp || null,
      },
      select: { id: true, alamat: true, whatsapp: true },
    });

    revalidatePath("/setting");
    return {
      message: "Berhasil menyimpan data!",
      success: true,
      data: saveAddress,
    };
  } catch (error) {
    console.error("GAGAL MEMPERBARUI DATA USER: ", error);

    return {
      message: SERVER_ERROR,
      success: false,
    };
  }
};

// fungsi ganti password (semua user yang sedang login)
export const UpdateSecurityConfig = async (data: SecurityType) => {
  try {
    const session = await auth();

    if (!session?.user) {
      return {
        message: "Akses ditolak, anda tidak memiliki izin!",
        success: false,
      };
    }

    const validated = securitySchema.safeParse(data);

    if (!validated.success) {
      return {
        message: validated.error.issues[0].message,
        success: false,
      };
    }

    const { oldPassword, newPassword } = validated.data;

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { password: true },
    });

    if (!user?.password) {
      return {
        message: "Akun ini tidak memakai password.",
        success: false,
      };
    }

    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);

    if (!isPasswordValid) {
      return {
        message: "Password lama salah!",
        success: false,
      };
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        password: await bcrypt.hash(newPassword, 12),
        passwordChangedAt: new Date(),
      },
    });

    revalidatePath("/admin/konfigurasi");

    return {
      message: "Password berhasil diubah! Masuk lagi dengan password baru.",
      success: true,
    };
  } catch (error) {
    console.error("gagal update security:", error);

    return {
      message: SERVER_ERROR,
      success: false,
    };
  }
};

// ---------------------------------------------------------------------------
// Gambar (Cloudinary)
// ---------------------------------------------------------------------------

// fungsi minta tanda tangan upload ke cloudinary (hanya untuk user yang login)
export const uploadImage = async (data?: { folder?: string }) => {
  const session = await auth();

  if (!session?.user) {
    return {
      success: false,
      message: "Silahkan login untuk mengunggah foto!",
    };
  }

  // batasi jumlah upload per user
  const key = `upload:${session.user.id}`;
  const dayKey = `upload:day:${session.user.id}`;
  const ip = await getClientIp();
  const ipKey = `upload:ip:${ip}`;

  if (
    (await isRateLimited(key, 20)) ||
    (await isRateLimited(dayKey, UPLOAD_MAX_PER_USER_DAY)) ||
    (ip !== "unknown" && (await isRateLimited(ipKey, UPLOAD_MAX_PER_IP_HOUR)))
  ) {
    return {
      success: false,
      message: "Terlalu banyak upload, coba lagi beberapa menit lagi.",
    };
  }

  try {
    await Promise.all([
      recordAttempt(key, UPLOAD_WINDOW_MS),
      recordAttempt(dayKey, UPLOAD_DAY_MS),
      recordAttempt(ipKey, UPLOAD_IP_WINDOW_MS),
    ]);

    return {
      success: true,
      data: signUploadParams(sanitizeFolder(data?.folder)),
    };
  } catch (error) {
    console.error("Gagal upload foto ke cloudinary:", error);

    return {
      message: SERVER_ERROR,
      success: false,
    };
  }
};

// fungsi hapus gambar dari cloudinary
export const DeleteImage = async (data: CloudinaryDelete) => {
  const session = await auth();

  if (!session?.user) {
    return {
      message: "Silahkan login terlebih dahulu!",
      success: false,
    };
  }

  try {
    const publicId =
      data.publicId ?? (data.url ? extractPublicId(data.url) : null);

    if (!publicId) {
      return {
        message: "Public ID tidak ditemukan!",
        success: false,
      };
    }

    // hanya gambar milik aplikasi ini yang boleh dihapus
    if (!publicId.startsWith(`${UPLOAD_FOLDER_ROOT}/`)) {
      return {
        message: "Gambar tidak dapat dihapus.",
        success: false,
      };
    }

    const allowed = await canManageAsset(
      publicId,
      session.user.id,
      session.user.role,
    );

    if (!allowed) {
      return {
        message: "Akses ditolak, gambar bukan milik Anda!",
        success: false,
      };
    }

    const deleted = await destroyByPublicId(publicId);

    if (!deleted) {
      throw new Error("Gagal menghapus di Cloudinary");
    }

    return {
      message: "Foto berhasil dihapus!",
      success: true,
    };
  } catch (error) {
    console.error("Gagal menghapus foto di cloudinary:", error);
    return {
      message: SERVER_ERROR,
      success: false,
    };
  }
};

// ---------------------------------------------------------------------------
// Produk
// ---------------------------------------------------------------------------

// fungsi tambah produk
// Validasi aturan bisnis varian yang tidak bisa dicek di zod (lihat komentar
// di productSchema pada lib/zod.ts): kombinasi dobel, konsistensi option2
// dengan variantOption2Name, minimal 1 varian. Kalau valid, sekalian hitung
// price (termurah) & stock (total) yang akan dipakai sebagai ringkasan di
// Product.
type VariantInput = ProductVariantItem;

const prepareVariants = (
  variantOption1Name: string | undefined,
  variantOption2Name: string | undefined,
  variants: VariantInput[] | undefined,
):
  | { ok: true; price: number; stock: number; data: VariantInput[] }
  | { ok: false; message: string } => {
  if (!variantOption1Name) {
    return {
      ok: false,
      message: 'Nama varian (misal "Warna") wajib diisi.',
    };
  }

  const list = variants ?? [];

  if (list.length === 0) {
    return { ok: false, message: "Tambahkan minimal 1 varian." };
  }

  const seen = new Set<string>();

  for (const v of list) {
    if (!v.option1) {
      return {
        ok: false,
        message: `Isi nilai "${variantOption1Name}" untuk setiap varian.`,
      };
    }

    if (variantOption2Name && !v.option2) {
      return {
        ok: false,
        message: `Isi nilai "${variantOption2Name}" untuk setiap varian.`,
      };
    }

    if (!variantOption2Name && v.option2) {
      return {
        ok: false,
        message:
          "Ada nilai varian kedua padahal nama varian kedua belum diisi.",
      };
    }

    const key = `${v.option1}::${v.option2 ?? ""}`;

    if (seen.has(key)) {
      return {
        ok: false,
        message: "Ada kombinasi varian yang sama persis, hapus salah satu.",
      };
    }

    seen.add(key);
  }

  return {
    ok: true,
    price: Math.min(...list.map((v) => v.price)),
    stock: list.reduce((sum, v) => sum + v.stock, 0),
    data: list,
  };
};

// tanda tangan ringkas satu set varian, dipakai buat membandingkan "apakah
// varian berubah" tanpa peduli urutan barisnya
const variantsSignature = (
  list: { option1: string | null; option2: string | null; price: number; stock: number }[],
) =>
  JSON.stringify(
    [...list]
      .map((v) => `${v.option1 ?? ""}|${v.option2 ?? ""}|${v.price}|${v.stock}`)
      .sort(),
  );

export const AddProduct = async (data: ProductType) => {
  const session = await auth();

  if (!session?.user || session.user.role !== "PENJUAL") {
    return {
      message: "Akses ditolak, Silahkan Login!",
      success: false,
    };
  }

  try {
    const validateFields = productSchema.safeParse(data);

    if (!validateFields.success) {
      return {
        message: validateFields.error.issues[0].message,
        success: false,
      };
    }

    const {
      nama,
      description,
      images,
      stock,
      discount,
      price,
      category,
      hasVariants,
      variantOption1Name,
      variantOption2Name,
      variants,
    } = validateFields.data;

    let finalPrice = price;
    let finalStock = stock;
    let variantsToCreate: VariantInput[] = [];

    if (hasVariants) {
      const prepared = prepareVariants(
        variantOption1Name,
        variantOption2Name,
        variants,
      );

      if (!prepared.ok) {
        await Promise.all(images.map(deleteImageIfUnreferenced));

        return { message: prepared.message, success: false };
      }

      finalPrice = prepared.price;
      finalStock = prepared.stock;
      variantsToCreate = prepared.data;
    }

    const toko = await prisma.toko.findUnique({
      where: { userId: session.user.id },
      select: {
        id: true,
        isVerified: true,
        activeUntil: true,
        productLimit: true,
        _count: { select: { products: true } },
      },
    });

    // jika belum terverifikasi, tidak dapat menambahkan produk
    if (!toko?.isVerified) {
      // hapus gambar yang baru diupload (kalau belum dipakai data lain)
      await Promise.all(images.map(deleteImageIfUnreferenced));

      return {
        message: "Toko belum terverifikasi, Hubungi Admin!",
        success: false,
      };
    }

    if (toko.activeUntil && toko.activeUntil <= new Date()) {
      await Promise.all(images.map(deleteImageIfUnreferenced));

      return {
        message: "Masa aktif toko sudah habis. Hubungi admin untuk perpanjangan.",
        success: false,
      };
    }

    const { defaultProductLimit } = await getWebConfig();
    const limit = effectiveProductLimit(toko.productLimit, defaultProductLimit);

    if (limit !== null && toko._count.products >= limit) {
      await Promise.all(images.map(deleteImageIfUnreferenced));

      return {
        message: `Batas ${limit} produk sudah tercapai. Hapus produk lama atau hubungi admin untuk menambah batas.`,
        success: false,
      };
    }

    const tokoId = toko.id;

    const newProduct = await prisma.product.create({
      data: {
        name: nama,
        description,
        slug: makeSlug(nama),
        images,
        stock: finalStock,
        discount,
        price: finalPrice,
        category: category as Prisma.ProductCreateInput["category"],
        tokoId,
        status: "Pending",
        hasVariants,
        variantOption1Name: hasVariants ? variantOption1Name : null,
        variantOption2Name: hasVariants ? (variantOption2Name ?? null) : null,
        ...(hasVariants
          ? {
              variants: {
                create: variantsToCreate.map((v) => ({
                  option1: v.option1 ?? null,
                  option2: v.option2 ?? null,
                  price: v.price,
                  stock: v.stock,
                })),
              },
            }
          : {}),
      },
    });

    revalidatePath("/toko/produk-saya");
    revalidatePath("/admin/products");
    revalidatePath("/admin/kurasi-products");
    revalidatePath("/");

    return {
      message: "Produk berhasil ditambahkan!",
      success: true,
      data: newProduct,
    };
  } catch (error) {
    console.error("gagal menambahkan product: ", error);
    return {
      message: SERVER_ERROR,
      success: false,
    };
  }
};

// fungsi edit produk
export const EditProduct = async (data: ProductType) => {
  const session = await auth();

  if (!session?.user || session.user.role !== "PENJUAL") {
    return {
      message: "Akses ditolak, Silahkan Login!",
      success: false,
    };
  }

  try {
    const validateFields = editProductSchema.safeParse(data);

    if (!validateFields.success) {
      return {
        message: validateFields.error.issues[0].message,
        success: false,
      };
    }

    const {
      id,
      nama,
      description,
      images,
      stock,
      discount,
      price,
      category,
      hasVariants,
      variantOption1Name,
      variantOption2Name,
      variants,
    } = validateFields.data;

    // Cek status verifikasi toko
    const tokoId = await checkTokoVerified(session.user.id);

    if (!tokoId) {
      return {
        message: "Toko belum terverifikasi, Hubungi Admin!",
        success: false,
      };
    }

    const product = await prisma.product.findUnique({
      where: { id },
      select: {
        name: true,
        description: true,
        images: true,
        price: true,
        category: true,
        status: true,
        hasVariants: true,
        variantOption1Name: true,
        variantOption2Name: true,
        variants: {
          select: { option1: true, option2: true, price: true, stock: true },
        },
        toko: { select: { userId: true } },
      },
    });

    if (!product) {
      return {
        message: "Produk tidak ditemukan!",
        success: false,
      };
    }

    // pastikan produk milik user yang sedang login
    if (product.toko.userId !== session.user.id) {
      return {
        message: "Akses ditolak, Produk bukan milik Anda!",
        success: false,
      };
    }

    let finalPrice = price;
    let finalStock = stock;
    let variantsToCreate: VariantInput[] = [];

    if (hasVariants) {
      const prepared = prepareVariants(
        variantOption1Name,
        variantOption2Name,
        variants,
      );

      if (!prepared.ok) {
        return { message: prepared.message, success: false };
      }

      finalPrice = prepared.price;
      finalStock = prepared.stock;
      variantsToCreate = prepared.data;
    }

    // Kalau isi yang dinilai kurator berubah, produk harus dikurasi ulang.
    // Perubahan stok dan diskon tidak perlu kurasi ulang. Foto dibandingkan
    // sebagai himpunan supaya sekadar menata ulang urutan (ganti sampul)
    // tidak memicu kurasi ulang.
    const imagesChanged =
      JSON.stringify([...product.images].sort()) !==
      JSON.stringify([...images].sort());

    const variantsChanged =
      Boolean(product.hasVariants) !== Boolean(hasVariants) ||
      (product.variantOption1Name ?? undefined) !== variantOption1Name ||
      (product.variantOption2Name ?? undefined) !== variantOption2Name ||
      variantsSignature(product.variants) !==
        variantsSignature(
          variantsToCreate.map((v) => ({
            option1: v.option1 ?? null,
            option2: v.option2 ?? null,
            price: v.price,
            stock: v.stock,
          })),
        );

    const needsReview =
      product.name !== nama ||
      product.description !== description ||
      imagesChanged ||
      product.category !== category ||
      product.price !== finalPrice ||
      variantsChanged;

    const nextStatus: StatusProduct =
      needsReview && product.status !== "Pending" ? "Pending" : product.status;

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        name: nama,
        description,
        images,
        stock: finalStock,
        discount,
        price: finalPrice,
        category: category as Prisma.ProductUpdateInput["category"],
        status: nextStatus,
        hasVariants,
        variantOption1Name: hasVariants ? variantOption1Name : null,
        variantOption2Name: hasVariants ? (variantOption2Name ?? null) : null,
        variants: {
          deleteMany: {},
          ...(hasVariants
            ? {
                create: variantsToCreate.map((v) => ({
                  option1: v.option1 ?? null,
                  option2: v.option2 ?? null,
                  price: v.price,
                  stock: v.stock,
                })),
              }
            : {}),
        },
      },
    });

    // hapus foto yang sudah tidak dipakai lagi dari Cloudinary (yang masih
    // dipakai di urutan baru tetap dibiarkan)
    const removedImages = product.images.filter((url) => !images.includes(url));
    await Promise.all(removedImages.map((url) => destroyByUrlQuietly(url)));

    revalidatePath("/toko/produk-saya");
    revalidatePath("/admin/products");
    revalidatePath("/admin/kurasi-products");
    revalidatePath("/");

    return {
      message:
        nextStatus !== product.status
          ? "Produk diperbarui dan menunggu kurasi ulang dari admin."
          : "Produk berhasil diperbarui!",
      success: true,
      data: updatedProduct,
    };
  } catch (error) {
    console.error("gagal edit product:", error);

    return {
      message: SERVER_ERROR,
      success: false,
    };
  }
};

// fungsi hapus produk
export const DeleteProduct = async (id: string) => {
  const session = await auth();
  const userRole = session?.user.role;

  if (
    !session?.user ||
    (userRole !== "PENJUAL" && userRole !== "ADMIN")
  ) {
    return {
      message: "Akses ditolak, Anda tidak memiliki izin!",
      success: false,
    };
  }

  try {
    const isAdmin = userRole === "ADMIN";

    if (!isAdmin) {
      const tokoId = await checkTokoVerified(session.user.id);

      if (!tokoId) {
        return {
          message: "Toko belum terverifikasi, Hubungi Admin!",
          success: false,
        };
      }
    }

    const product = await prisma.product.findUnique({
      where: { id },
      select: { images: true, toko: { select: { userId: true } } },
    });

    if (!product) {
      return {
        message: "Produk tidak ditemukan!",
        success: false,
      };
    }

    // penjual hanya boleh menghapus produknya sendiri, admin boleh semua
    if (!isAdmin && product.toko.userId !== session.user.id) {
      return {
        message: "Akses ditolak, Produk bukan milik Anda!",
        success: false,
      };
    }

    // hapus produk dari database, lalu gambarnya
    await prisma.product.delete({
      where: { id },
    });

    await Promise.all(product.images.map((url) => destroyByUrlQuietly(url)));

    revalidatePath("/toko/produk-saya");
    revalidatePath("/admin/products");
    revalidatePath("/");

    return {
      message: "Produk berhasil dihapus!",
      success: true,
    };
  } catch (error) {
    console.error("gagal menghapus product:", error);

    return {
      message: SERVER_ERROR,
      success: false,
    };
  }
};

// fungsi verifikasi produk
export const VerifyProduct = async (id: string, data: string) => {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
      return {
        message: "Akses ditolak, hanya Admin yang bisa verifikasi!",
        success: false,
      };
    }

    if (!(STATUS_PRODUCT_VALUES as readonly string[]).includes(data)) {
      return { message: "Status produk tidak valid!", success: false };
    }

    // Update status produk
    const updatedProduct = await prisma.product.update({
      where: { id },
      data: { status: data as StatusProduct },
    });

    revalidatePath("/admin/kurasi-products");
    revalidatePath("/");

    return {
      success: true,
      message:
        updatedProduct.status === "Approved"
          ? "Produk berhasil disetujui!"
          : "Produk telah ditolak!",
    };
  } catch (error) {
    console.error("Gagal update verify:", error);
    return { success: false, message: SERVER_ERROR };
  }
};

// ---------------------------------------------------------------------------
// Toko
// ---------------------------------------------------------------------------

// fungsi buat profil toko
export const CreateToko = async (data: TokoType) => {
  const session = await auth();

  if (!session?.user || session.user.role !== "PENJUAL") {
    return {
      message: "Akses ditolak, Anda tidak memiliki izin!",
      success: false,
    };
  }

  try {
    const validateFields = tokoSchema.safeParse(data);

    if (!validateFields.success) {
      return {
        message: validateFields.error.issues[0].message,
        success: false,
      };
    }

    const { namaToko, deskripsi, logo, alamat, noWhatsapp, fulfillment, deliveryNote } =
      validateFields.data;

    // Cek apakah user SUDAH punya toko sebelumnya
    const existingToko = await prisma.toko.findUnique({
      where: { userId: session.user.id },
      select: { logo: true },
    });

    // Slug hanya dibuat untuk toko baru dan tidak berubah lagi (link yang
    // sudah dibagikan tetap jalan). Hasilnya bersih: /nama-toko
    const newSlug = existingToko
      ? ""
      : await uniqueTokoSlug(
          namaToko,
          async (candidate) =>
            !!(await prisma.toko.findUnique({
              where: { slug: candidate },
              select: { id: true },
            })),
        );

    // Upsert.
    const toko = await prisma.toko.upsert({
      where: { userId: session.user.id },
      update: {
        namaToko,
        deskripsi,
        logo,
        alamat,
        noWhatsapp,
        deliveryNote,
        // tidak dikirim = jangan ubah pilihan yang sudah tersimpan
        ...(fulfillment ? { fulfillment } : {}),
      },
      create: {
        namaToko,
        deskripsi,
        logo,
        alamat,
        noWhatsapp,
        deliveryNote,
        ...(fulfillment ? { fulfillment } : {}),
        slug: newSlug,
        userId: session.user.id,
        isVerified: false,
      },
    });

    // Jika logo diganti, hapus logo lama setelah data baru tersimpan
    if (existingToko?.logo && existingToko.logo !== logo) {
      await destroyByUrlQuietly(existingToko.logo);
    }

    revalidatePath("/toko/profile");
    revalidatePath("/admin/toko");

    return {
      message: "Profil toko berhasil disimpan!",
      success: true,
      data: toko,
    };
  } catch (error: unknown) {
    console.error("gagal buat profile toko:", error);

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          message: "Nama toko sudah digunakan!",
          success: false,
        };
      }
    }

    return {
      message: SERVER_ERROR,
      success: false,
    };
  }
};

// fungsi hapus toko
export const DeleteToko = async (id: string) => {
  try {
    const session = await auth();

    if (session?.user.role !== "ADMIN") {
      return { message: "Akses ditolak!", success: false };
    }

    // Ambil data produk & gambar sebelum dihapus
    const toko = await prisma.toko.findUnique({
      where: { id },
      select: {
        logo: true,
        userId: true,
        products: { select: { images: true } },
      },
    });

    if (!toko) return { message: "Toko tidak ditemukan!", success: false };

    // Hapus toko (produk dan pesanan ikut terhapus lewat cascade) dan
    // kembalikan role pemiliknya, dalam satu transaksi.
    await prisma.$transaction([
      prisma.toko.delete({ where: { id } }),
      prisma.user.updateMany({
        where: { id: toko.userId, role: "PENJUAL" },
        data: { role: "USER" },
      }),
    ]);

    // Gambar dihapus setelah database berhasil, supaya tidak ada produk
    // yang tinggal nama tanpa foto kalau transaksi gagal.
    const urls = [toko.logo, ...toko.products.flatMap((p) => p.images)];
    await Promise.all(urls.map((url) => destroyByUrlQuietly(url)));

    revalidatePath("/admin/toko");
    revalidatePath("/");

    return {
      message: "Toko dan seluruh datanya berhasil dihapus!",
      success: true,
    };
  } catch (error) {
    console.error("Gagal hapus toko:", error);
    return { message: SERVER_ERROR, success: false };
  }
};

// fungsi verifikasi toko
export const VerifyToko = async (id: string) => {
  try {
    const session = await auth();

    if (session?.user.role !== "ADMIN") {
      return { message: "Akses ditolak!", success: false };
    }

    // Cari data toko sekarang
    const toko = await prisma.toko.findUnique({
      where: { id },
      select: { isVerified: true, namaToko: true, activeUntil: true },
    });

    if (!toko) return { message: "Toko tidak ditemukan!", success: false };

    const { trialDays } = await getWebConfig();

    // Saat pertama kali diverifikasi, mulai masa percobaan (kalau diaktifkan
    // di konfigurasi). Toko yang sudah punya masa aktif tidak diubah.
    const startTrial =
      !toko.isVerified && !toko.activeUntil && trialDays > 0;

    // Update dengan nilai kebalikannya
    const updatedToko = await prisma.toko.update({
      where: { id },
      data: {
        isVerified: !toko.isVerified,
        ...(startTrial ? { activeUntil: extendFrom(null, trialDays) } : {}),
      },
    });

    revalidatePath("/admin/toko");
    revalidatePath("/admin/kurasi-toko");
    revalidatePath("/");

    return {
      success: true,
      message: updatedToko.isVerified
        ? `Toko ${toko.namaToko} berhasil diverifikasi!`
        : `Verifikasi toko ${toko.namaToko} telah dicabut!`,
    };
  } catch (error) {
    console.error("Gagal update verify:", error);
    return { success: false, message: SERVER_ERROR };
  }
};

// User biasa mendaftar jadi penjual sendiri. Toko tetap harus diisi dan
// diverifikasi admin sebelum bisa menjual, jadi ini bukan jalan pintas.
export const BecomeSeller = async () => {
  try {
    const session = await auth();

    if (!session?.user) {
      return { success: false, message: "Silakan login terlebih dahulu." };
    }

    if (session.user.role === "PENJUAL") {
      return { success: true, message: "Kamu sudah terdaftar sebagai penjual." };
    }

    if (session.user.role !== "USER") {
      return {
        success: false,
        message: "Akun admin tidak bisa mendaftar sebagai penjual.",
      };
    }

    // kalau email diaktifkan, penjual mandiri wajib punya email terverifikasi
    if (isMailConfigured()) {
      const account = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { emailVerified: true },
      });

      if (!account?.emailVerified) {
        return {
          success: false,
          message:
            "Verifikasi email kamu dulu sebelum membuka toko. Cek email atau kirim ulang dari banner di atas.",
        };
      }
    }

    const { isOpenSellerRegistration } = await getWebConfig();

    if (!isOpenSellerRegistration) {
      return {
        success: false,
        message: "Pendaftaran penjual mandiri sedang ditutup. Hubungi admin.",
      };
    }

    // updateMany + syarat role USER: tidak menurunkan admin atau menimpa role lain
    const changed = await prisma.user.updateMany({
      where: { id: session.user.id, role: "USER" },
      data: { role: "PENJUAL" },
    });

    revalidatePath("/admin/users");

    // gagal kirim email tidak menggagalkan pendaftaran jadi penjual. Email dan
    // nama diambil ulang dari database (bukan dari sesi) supaya selalu akurat.
    if (changed.count > 0) {
      const account = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { email: true, name: true },
      });

      if (account?.email) {
        const { siteName } = await getSiteSettings();
        const mail = sellerWelcomeEmail({
          siteName,
          name: account.name ?? "pengguna",
          url: getBaseUrl(),
          tokoUrl: `${getBaseUrl()}/toko/profile`,
        });
        await sendMail({ to: account.email, ...mail });
      }
    }

    return {
      success: true,
      message: "Berhasil! Lengkapi profil tokomu untuk mulai berjualan.",
    };
  } catch (error) {
    console.error("gagal daftar jadi penjual:", error);
    return { success: false, message: SERVER_ERROR };
  }
};

const requireAdmin = async () => {
  const session = await auth();
  return session?.user && session.user.role === "ADMIN" ? session.user : null;
};

// Admin memperpanjang masa aktif toko (dihitung dari tanggal yang lebih akhir:
// sekarang atau masa aktif saat ini)
export const ExtendTokoPeriod = async (tokoId: string, days: number) => {
  try {
    if (!(await requireAdmin())) {
      return { message: "Akses ditolak!", success: false };
    }

    if (!(EXTEND_DAY_OPTIONS as readonly number[]).includes(days)) {
      return { message: "Pilihan durasi tidak valid.", success: false };
    }

    const toko = await prisma.toko.findUnique({
      where: { id: tokoId },
      select: { namaToko: true, activeUntil: true },
    });

    if (!toko) return { message: "Toko tidak ditemukan!", success: false };

    const activeUntil = extendFrom(toko.activeUntil, days);

    await prisma.toko.update({ where: { id: tokoId }, data: { activeUntil } });

    revalidatePath("/admin/toko");
    revalidatePath("/");

    return {
      message: `Masa aktif ${toko.namaToko} diperpanjang ${days} hari.`,
      success: true,
    };
  } catch (error) {
    console.error("gagal perpanjang toko:", error);
    return { message: SERVER_ERROR, success: false };
  }
};

// Admin menjadikan toko tanpa batas waktu
export const SetTokoUnlimited = async (tokoId: string) => {
  try {
    if (!(await requireAdmin())) {
      return { message: "Akses ditolak!", success: false };
    }

    await prisma.toko.update({
      where: { id: tokoId },
      data: { activeUntil: null },
    });

    revalidatePath("/admin/toko");
    revalidatePath("/");

    return { message: "Toko sekarang tanpa batas waktu.", success: true };
  } catch (error) {
    console.error("gagal set toko tanpa batas:", error);
    return { message: SERVER_ERROR, success: false };
  }
};

// Admin mengatur batas produk satu toko (null = ikut batas bawaan)
export const SetTokoProductLimit = async (
  tokoId: string,
  limit: number | null,
) => {
  try {
    if (!(await requireAdmin())) {
      return { message: "Akses ditolak!", success: false };
    }

    const validated = tokoLimitSchema.safeParse(limit);

    if (!validated.success) {
      return { message: validated.error.issues[0].message, success: false };
    }

    await prisma.toko.update({
      where: { id: tokoId },
      data: { productLimit: validated.data },
    });

    revalidatePath("/admin/toko");

    return {
      message:
        validated.data === null
          ? "Batas produk toko mengikuti batas bawaan."
          : `Batas produk toko diatur ke ${validated.data}.`,
      success: true,
    };
  } catch (error) {
    console.error("gagal atur batas produk:", error);
    return { message: SERVER_ERROR, success: false };
  }
};

// ---------------------------------------------------------------------------
// Konfigurasi web (admin)
// ---------------------------------------------------------------------------

// fungsi simpan konfigurasi web
export const SaveGeneralConfig = async (data: UmumType) => {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
      return {
        message: "Akses ditolak, anda tidak memiliki izin!",
        success: false,
      };
    }

    const validated = webConfigSchema.safeParse(data);

    if (!validated.success) {
      return {
        message: validated.error.issues[0].message,
        success: false,
      };
    }

    const saveConfig = await prisma.webConfig.upsert({
      where: { id: WEB_CONFIG_ID },
      update: validated.data,
      create: { id: WEB_CONFIG_ID, ...validated.data },
    });

    revalidatePath("/", "layout");

    return {
      message: "Konfigurasi web berhasil disimpan!",
      success: true,
      data: saveConfig,
    };
  } catch (error) {
    console.error("gagal membuat konfigurasi web:", error);

    return {
      message: SERVER_ERROR,
      success: false,
    };
  }
};

// fungsi save data profil admin
export const SaveProfilAdminConfig = async (data: ProfilAdminType) => {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
      return {
        message: "Akses ditolak, anda tidak memiliki izin!",
        success: false,
      };
    }

    const validated = profileSchema.safeParse(data);

    if (!validated.success) {
      return {
        message: validated.error.issues[0].message,
        success: false,
      };
    }

    const { name, email, image } = validated.data;
    const id = session.user.id;

    const existingEmail = await prisma.user.findUnique({
      where: { email },
    });

    if (existingEmail && existingEmail.id !== id) {
      return {
        message: "Email sudah terdaftar!",
        success: false,
      };
    }

    const before = await prisma.user.findUnique({
      where: { id },
      select: { image: true },
    });

    const saveProfil = await prisma.user.update({
      where: { id },
      data: { name, email, image: image || null },
      select: { id: true, name: true, email: true, image: true },
    });

    if (before?.image && before.image !== saveProfil.image) {
      await destroyByUrlQuietly(before.image);
    }

    revalidatePath("/admin/konfigurasi");
    revalidatePath("/admin/users");

    return {
      message: "Profil admin berhasil disimpan!",
      success: true,
      data: saveProfil,
    };
  } catch (error) {
    console.error("gagal update profil admin:", error);

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          message: "Email sudah terdaftar!",
          success: false,
        };
      }
    }

    return {
      message: SERVER_ERROR,
      success: false,
    };
  }
};

// ---------------------------------------------------------------------------
// Pesanan
// ---------------------------------------------------------------------------

// fungsi buat orderan. Client hanya mengirim id produk dan jumlah; nama,
// harga, stok, dan total dihitung ulang dari database.
export const createOrder = async (data: {
  tokoId: string;
  fulfillment?: Fulfillment;
  items: { id: string; quantity: number; variantId?: string }[];
  buyer: { name: string; whatsapp: string };
}) => {
  // Login opsional: pembeli tamu cukup mengisi nama dan WhatsApp
  const session = await auth();

  const validated = createOrderSchema.safeParse(data);

  if (!validated.success) {
    return {
      message: validated.error.issues[0].message,
      success: false,
    };
  }

  const { tokoId, items, buyer, fulfillment: chosenFulfillment } = validated.data;

  // Tanpa akun, pembatas inilah yang menahan spam
  const ip = await getClientIp();
  const ipKey = `order:ip:${ip}`;
  const waKey = `order:wa:${buyer.whatsapp}`;

  if (
    (ip !== "unknown" && (await isRateLimited(ipKey, ORDER_MAX_PER_IP))) ||
    (await isRateLimited(waKey, ORDER_MAX_PER_WA))
  ) {
    return {
      success: false,
      message: "Terlalu banyak pesanan dalam waktu singkat. Coba lagi nanti.",
    };
  }

  try {
    // gabungkan jika ada produk (atau kombinasi varian) yang dobel; dikunci
    // dengan productId+variantId supaya dua varian dari produk yang sama
    // tidak tertukar jadi satu baris
    const itemsByKey = new Map<
      string,
      { productId: string; variantId?: string; quantity: number }
    >();
    for (const item of items) {
      const key = `${item.id}::${item.variantId ?? ""}`;
      const existing = itemsByKey.get(key);
      itemsByKey.set(key, {
        productId: item.id,
        variantId: item.variantId,
        quantity: (existing?.quantity ?? 0) + item.quantity,
      });
    }

    const productIds = [...new Set([...itemsByKey.values()].map((v) => v.productId))];

    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        tokoId,
        status: "Approved",
        toko: publicTokoWhere(),
      },
      select: {
        id: true,
        name: true,
        price: true,
        discount: true,
        stock: true,
        hasVariants: true,
        variants: {
          select: { id: true, option1: true, option2: true, price: true, stock: true },
        },
        toko: {
          select: {
            namaToko: true,
            noWhatsapp: true,
            userId: true,
            fulfillment: true,
          },
        },
      },
    });

    if (products.length !== productIds.length) {
      throw new ActionError(
        "Ada produk yang sudah tidak tersedia. Segarkan keranjang kamu.",
      );
    }

    const toko = products[0].toko;

    // Tidak boleh memesan dari toko sendiri (mencegah peringkat dicurangi)
    if (
      session?.user?.id === toko.userId ||
      (toko.noWhatsapp && normalizeWa(toko.noWhatsapp) === buyer.whatsapp)
    ) {
      throw new ActionError("Kamu tidak bisa memesan dari tokomu sendiri.");
    }

    const fulfillmentChoice = chooseFulfillment(toko.fulfillment, chosenFulfillment);
    if (!fulfillmentChoice.ok) throw new ActionError(fulfillmentChoice.message);

    const productsById = new Map(products.map((p) => [p.id, p]));

    const orderItems: OrderItem[] = [...itemsByKey.values()].map((entry) => {
      const product = productsById.get(entry.productId);
      // sudah dipastikan ada lewat pengecekan products.length di atas
      if (!product) {
        throw new ActionError(
          "Ada produk yang sudah tidak tersedia. Segarkan keranjang kamu.",
        );
      }

      if (product.hasVariants) {
        if (!entry.variantId) {
          throw new ActionError(
            `Pilih dulu varian untuk ${product.name}.`,
          );
        }

        const variant = product.variants.find((v) => v.id === entry.variantId);

        if (!variant) {
          throw new ActionError(
            `Varian ${product.name} yang kamu pilih sudah tidak ada. Segarkan keranjang kamu.`,
          );
        }

        if (entry.quantity > variant.stock) {
          throw new ActionError(
            `Stok ${product.name} tinggal ${variant.stock}, kurangi jumlahnya.`,
          );
        }

        const variantLabel = [variant.option1, variant.option2]
          .filter(Boolean)
          .join(" - ");

        return {
          id: product.id,
          name: variantLabel ? `${product.name} (${variantLabel})` : product.name,
          quantity: entry.quantity,
          price: hargaAkhir(variant.price, product.discount),
          variantId: variant.id,
        };
      }

      if (entry.quantity > product.stock) {
        throw new ActionError(
          `Stok ${product.name} tinggal ${product.stock}, kurangi jumlahnya.`,
        );
      }

      return {
        id: product.id,
        name: product.name,
        quantity: entry.quantity,
        price: hargaAkhir(product.price, product.discount),
      };
    });

    const totalPrice = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    if (totalPrice > 2_000_000_000) {
      throw new ActionError("Total pesanan terlalu besar.");
    }

    // Pesanan yang tidak diproses penjual dibatalkan otomatis setelah 2 hari
    await prisma.order.updateMany({
      where: {
        tokoId,
        status: "PENDING",
        createdAt: { lte: orderExpiryCutoff() },
      },
      data: { status: "CANCELLED" },
    });

    const pending = await prisma.order.count({
      where: {
        tokoId,
        status: "PENDING",
        OR: [
          { buyerWhatsapp: buyer.whatsapp },
          ...(session?.user?.id ? [{ buyerId: session.user.id }] : []),
        ],
      },
    });

    if (pending >= MAX_PENDING_PER_BUYER) {
      throw new ActionError(
        `Kamu masih punya ${pending} pesanan di toko ini yang belum diproses penjual. Tunggu dulu ya.`,
      );
    }

    const newOrder = await prisma.order.create({
      data: {
        tokoId,
        buyerId: session?.user?.id ?? null,
        buyerName: buyer.name,
        buyerWhatsapp: buyer.whatsapp,
        items: orderItems as unknown as Prisma.InputJsonValue,
        totalPrice,
        fulfillment: fulfillmentChoice.method,
        status: "PENDING",
      },
    });

    await Promise.all([
      recordAttempt(ipKey, ORDER_WINDOW_MS),
      recordAttempt(waKey, ORDER_WINDOW_MS),
    ]);

    revalidatePath("/toko/order");

    return {
      message: "Pesanan terkirim, lanjutkan lewat WhatsApp.",
      success: true,
      data: {
        orderId: newOrder.id,
        code: orderCode(newOrder.id),
        totalPrice,
        items: orderItems,
        fulfillment: fulfillmentChoice.method,
        tokoName: toko.namaToko,
        tokoWhatsapp: toko.noWhatsapp,
      },
    };
  } catch (error) {
    if (error instanceof ActionError) {
      return { success: false, message: error.message };
    }

    console.error("CREATE_ORDER_ERROR:", error);
    return { success: false, message: "Gagal membuat pesanan" };
  }
};

// Data terbaru produk di keranjang (harga, stok, ketersediaan). Hanya membaca
// data yang memang tampil ke publik, jadi aman dipanggil tanpa login.
export const getCartSnapshot = async (ids: string[]) => {
  const cleanIds = [...new Set(ids)]
    .filter((id) => typeof id === "string" && id.length > 0)
    .slice(0, 100);

  if (cleanIds.length === 0) return [];

  // id baris keranjang: productId polos, atau `${productId}::${variantId}`
  // kalau baris itu punya varian (lihat komentar CartItem.id di types/cart.d.ts)
  const parsed = cleanIds.map((raw) => {
    const [productId, variantId] = raw.split("::");
    return { raw, productId, variantId: variantId || undefined };
  });

  const productIds = [...new Set(parsed.map((p) => p.productId))];

  const products = await prisma.product.findMany({
    where: {
      id: { in: productIds },
      status: "Approved",
      toko: publicTokoWhere(),
    },
    select: {
      id: true,
      price: true,
      discount: true,
      stock: true,
      hasVariants: true,
      variants: { select: { id: true, price: true, stock: true } },
      toko: { select: { id: true, fulfillment: true, deliveryNote: true } },
    },
  });

  const productById = new Map(products.map((p) => [p.id, p]));

  const result: {
    id: string;
    price: number;
    stock: number;
    tokoId: string;
    fulfillment: Fulfillment[];
    deliveryNote: string | null;
  }[] = [];

  for (const { raw, productId, variantId } of parsed) {
    const p = productById.get(productId);
    if (!p) continue;

    let price = hargaAkhir(p.price, p.discount);
    let stock = p.stock;

    if (p.hasVariants) {
      const variant = p.variants.find((v) => v.id === variantId);
      // varian sudah dihapus/diubah penjual -- buang baris ini dari keranjang
      if (!variant) continue;
      price = hargaAkhir(variant.price, p.discount);
      stock = variant.stock;
    }

    result.push({
      id: raw,
      price,
      stock,
      tokoId: p.toko.id,
      fulfillment: normalizeFulfillment(p.toko.fulfillment),
      deliveryNote: p.toko.deliveryNote,
    });
  }

  return result;
};

// fungsi konfirmasi orderan (stok dikurangi secara atomik)
export const confirmOrder = async (orderId: string) => {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== "PENJUAL") {
      return {
        success: false,
        message: "Akses ditolak, anda tidak memiliki izin!",
      };
    }

    const toko = await prisma.toko.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });
    if (!toko) return { success: false, message: "Toko tidak ditemukan" };

    const order = await prisma.order.findFirst({
      where: { id: orderId, tokoId: toko.id, status: "PENDING" },
    });

    if (!order) {
      return {
        success: false,
        message: "Pesanan tidak ditemukan atau sudah diproses",
      };
    }

    // pesanan yang terlalu lama dibiarkan dibatalkan otomatis, bukan dikonfirmasi
    if (isOrderExpired(order.createdAt)) {
      await prisma.order.updateMany({
        where: { id: orderId, status: "PENDING" },
        data: { status: "CANCELLED" },
      });
      revalidatePath("/toko/order");
      return {
        success: false,
        message:
          "Pesanan ini sudah lebih dari 2 hari dan dibatalkan otomatis. Minta pembeli memesan lagi.",
      };
    }

    const parsedItems = storedOrderItemsSchema.safeParse(order.items);
    if (!parsedItems.success) {
      return { success: false, message: "Data pesanan tidak valid" };
    }

    await prisma.$transaction(async (tx) => {
      // tandai selesai lebih dulu; kalau sudah diproses di tempat lain, batal
      const marked = await tx.order.updateMany({
        where: { id: orderId, tokoId: toko.id, status: "PENDING" },
        data: {
          status: "COMPLETED",
          // kunci link konfirmasi diterima untuk pembeli
          receiveToken: randomBytes(16).toString("base64url"),
        },
      });

      if (marked.count === 0) {
        throw new ActionError("Pesanan sudah diproses");
      }

      for (const item of parsedItems.data) {
        // item dengan varian: kurangi stok ProductVariant, bukan Product
        if (item.variantId) {
          const updated = await tx.productVariant.updateMany({
            where: {
              id: item.variantId,
              stock: { gte: item.quantity },
              product: { tokoId: toko.id },
            },
            data: { stock: { decrement: item.quantity } },
          });

          if (updated.count === 0) {
            throw new ActionError(
              `Stok ${item.name} tidak cukup untuk pesanan ini`,
            );
          }

          // Product.stock adalah ringkasan total semua varian -- ikut
          // dikurangi di transaksi yang sama supaya tetap sinkron dengan
          // jumlah stok varian yang sebenarnya.
          await tx.product.update({
            where: { id: item.id },
            data: { stock: { decrement: item.quantity } },
          });
          continue;
        }

        // hanya produk milik toko ini, dan hanya jika stok cukup
        const updated = await tx.product.updateMany({
          where: {
            id: item.id,
            tokoId: toko.id,
            stock: { gte: item.quantity },
          },
          data: { stock: { decrement: item.quantity } },
        });

        if (updated.count === 0) {
          throw new ActionError(
            `Stok ${item.name} tidak cukup untuk pesanan ini`,
          );
        }
      }
    });

    revalidatePath("/toko/order");
    revalidatePath("/toko");
    revalidatePath("/");
    return { success: true, message: "Pesanan dikonfirmasi, stok diperbarui!" };
  } catch (error) {
    if (error instanceof ActionError) {
      return { success: false, message: error.message };
    }

    console.error("LOG_ERROR_CONFIRM:", error);
    return { success: false, message: "Gagal konfirmasi pesanan" };
  }
};

// fungsi batalkan/tolak orderan
export const cancelOrder = async (orderId: string) => {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== "PENJUAL") {
      return {
        success: false,
        message: "Akses ditolak, anda tidak memiliki izin!",
      };
    }

    const toko = await prisma.toko.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });
    if (!toko) return { success: false, message: "Toko tidak ditemukan" };

    const result = await prisma.order.updateMany({
      where: { id: orderId, tokoId: toko.id, status: "PENDING" },
      data: { status: "CANCELLED" },
    });

    if (result.count === 0) {
      return {
        success: false,
        message: "Pesanan tidak ditemukan atau sudah diproses",
      };
    }

    revalidatePath("/toko/order");
    return { success: true, message: "Pesanan dibatalkan." };
  } catch (error) {
    console.error("CANCEL_ORDER_ERROR:", error);
    return { success: false, message: "Gagal membatalkan pesanan" };
  }
};

// Pembeli mengonfirmasi barang sudah diterima lewat link dari penjual.
// Tidak perlu login (pembeli boleh tamu); kunci rahasia di link jadi buktinya.
export const confirmReceivedByToken = async (token: string) => {
  try {
    if (typeof token !== "string" || token.length < 10 || token.length > 64) {
      return { success: false, message: "Link konfirmasi tidak valid." };
    }

    const result = await prisma.order.updateMany({
      where: { receiveToken: token, status: "COMPLETED", receivedAt: null },
      data: { receivedAt: new Date() },
    });

    if (result.count === 0) {
      const existing = await prisma.order.findUnique({
        where: { receiveToken: token },
        select: { receivedAt: true },
      });

      return existing?.receivedAt
        ? { success: true, message: "Pesanan ini sudah kamu konfirmasi. Terima kasih!" }
        : { success: false, message: "Link konfirmasi tidak valid." };
    }

    revalidatePath("/mitra");
    return { success: true, message: "Terima kasih! Konfirmasi kamu sudah dikirim." };
  } catch (error) {
    console.error("CONFIRM_RECEIVED_ERROR:", error);
    return { success: false, message: "Gagal menyimpan konfirmasi" };
  }
};

// Pembeli yang login mengonfirmasi dari halaman Pesanan saya
export const confirmReceivedByBuyer = async (orderId: string) => {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return { success: false, message: "Silakan masuk dulu." };
    }

    const result = await prisma.order.updateMany({
      where: {
        id: orderId,
        buyerId: session.user.id,
        status: "COMPLETED",
        receivedAt: null,
      },
      data: { receivedAt: new Date() },
    });

    if (result.count === 0) {
      return {
        success: false,
        message: "Pesanan tidak ditemukan atau sudah dikonfirmasi.",
      };
    }

    revalidatePath("/pesanan");
    revalidatePath("/mitra");
    return { success: true, message: "Terima kasih! Pesanan ditandai diterima." };
  } catch (error) {
    console.error("CONFIRM_RECEIVED_BUYER_ERROR:", error);
    return { success: false, message: "Gagal menyimpan konfirmasi" };
  }
};
