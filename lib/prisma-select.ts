import { Prisma } from "@prisma/client";

// Kolom user yang aman dikirim ke halaman. Jangan pernah ikutkan `password`
// (hash bcrypt) karena data dari server component ikut terserialisasi ke browser.
export const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  image: true,
  role: true,
  alamat: true,
  whatsapp: true,
  createdAt: true,
} satisfies Prisma.UserSelect;
