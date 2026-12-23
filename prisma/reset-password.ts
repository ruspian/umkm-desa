// Mengganti password satu akun lewat terminal. Dipakai kalau admin lupa
// password dan tidak ada admin lain yang bisa membuatkan link reset.
//
//   RESET_EMAIL=admin@contoh.id RESET_PASSWORD='<password-baru>' npm run admin:reset-password
//
// Password minimal 8 karakter dan memuat angka. Link reset yang masih aktif
// ikut dihapus.
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const main = async () => {
  const email = process.env.RESET_EMAIL?.trim().toLowerCase();
  const password = process.env.RESET_PASSWORD;

  if (!email || !password) {
    throw new Error("Isi RESET_EMAIL dan RESET_PASSWORD terlebih dahulu.");
  }

  if (password.length < 8 || !/[0-9]/.test(password)) {
    throw new Error("Password minimal 8 karakter dan memuat angka.");
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error(`Akun ${email} tidak ditemukan.`);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { password: await bcrypt.hash(password, 12) },
    }),
    prisma.passwordResetToken.deleteMany({ where: { userId: user.id } }),
  ]);

  console.log(`Password ${email} sudah diganti. Silakan masuk dengan password baru.`);
};

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
