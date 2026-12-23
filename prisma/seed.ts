// Membuat admin pertama dan pengaturan awal situs.
//
//   SEED_ADMIN_EMAIL=admin@contoh.id SEED_ADMIN_PASSWORD='<password-kuat>' npm run db:seed
//
// Aman dijalankan berulang kali: user yang sudah ada tidak diubah passwordnya,
// dan pengaturan situs yang sudah ada tidak ditimpa.
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const WEB_CONFIG_ID = "site_configuration_id";

const main = async () => {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME?.trim() || "Admin";

  if (!email || !password) {
    throw new Error(
      "Isi SEED_ADMIN_EMAIL dan SEED_ADMIN_PASSWORD terlebih dahulu.",
    );
  }

  if (password.length < 8 || !/[0-9]/.test(password)) {
    throw new Error("Password admin minimal 8 karakter dan memuat angka.");
  }

  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: { role: "ADMIN" },
    });
    console.log(`User ${email} sudah ada, role dijadikan ADMIN.`);
  } else {
    await prisma.user.create({
      data: {
        name,
        email,
        password: await bcrypt.hash(password, 12),
        role: "ADMIN",
      },
    });
    console.log(`Admin ${email} dibuat.`);
  }

  await prisma.webConfig.upsert({
    where: { id: WEB_CONFIG_ID },
    update: {},
    create: {
      id: WEB_CONFIG_ID,
      siteName: process.env.NEXT_PUBLIC_SITE_NAME || "UMKM Desa",
      slogan: "Produk asli dari desa kita",
      // nomor ini bisa diubah nanti lewat Admin > Konfigurasi > Umum
      contactWa: process.env.NEXT_PUBLIC_ADMIN_WA || null,
    },
  });
  console.log("Pengaturan situs siap.");
};

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
