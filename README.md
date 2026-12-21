# AsliSini - Digitalisasi UMKM

**AsliSini** adalah platform marketplace lokal yang dirancang khusus untuk memajukan UMKM di tingkat desa. Project ini dikembangkan untuk membantu warga desa mendigitalisasi produk unggulan mereka, mulai dari camilan khas hingga kerajinan tangan.

## 🚀 Fitur Utama

- **Autentikasi Aman**: Menggunakan Next-Auth (Auth.js) dengan proteksi Role-Based Access Control (RBAC).
- **Multi-Vendor System**: Warga bisa mendaftar sebagai penjual (setelah verifikasi admin) dan mengelola toko mereka sendiri.
- **Manajemen Produk**: Upload foto produk langsung ke Cloudinary dengan sistem _Signed Upload_ yang aman.
- **Dashboard Penjual**: Kelola stok, harga, diskon, dan deskripsi produk secara mandiri.
- **User Interface Modern**: Responsif, menggunakan Tailwind CSS, ShadcnUI, dan mendukung Dark Mode.
- **Search Engine**: Pencarian produk cepat menggunakan teknik _Debouncing_ untuk efisiensi server.

## 🔄 Alur Kerja Sistem (Workflow)

1.  **Pengunjung**: Dapat melihat produk dan mencari camilan atau kerajinan.
2.  **Pendaftaran Toko**: User yang ingin berjualan akan diarahkan untuk menghubungi Admin via WhatsApp guna proses verifikasi manual.
3.  **Verifikasi**: Admin mengubah role user menjadi `PENJUAL` di database.
4.  **Kelola Toko**: Penjual dapat mengakses dashboard khusus untuk mengunggah produk mereka.

## 🛠️ Stack Teknologi

- **Framework**: [Next.js 16 (App Router)](https://nextjs.org/)
- **Database**: PostgreSQL (mis. [Neon](https://neon.tech/))
- **ORM**: [Prisma](https://www.prisma.io/)
- **Authentication**: [Auth.js v5 (next-auth beta)](https://authjs.dev/)
- **Validation**: [Zod](https://zod.dev/)
- **Image Storage**: [Cloudinary](https://cloudinary.com/)
- **Styling**: Tailwind CSS & Lucide React Icons

## 📂 Struktur Folder

```text
├── app/               # Next.js App Router (halaman & layout)
├── components/        # Komponen UI
├── lib/               # Server Actions (action.ts), auth, zod, helper
├── tests/             # Unit test (vitest)
├── types/             # Definisi TypeScript
├── prisma/            # Skema, migrasi, dan seed
└── public/            # Aset statis
```

## ⚙️ Instalasi Lokal

1. Clone dan install

   ```bash
   git clone https://github.com/ruspian/umkm-desa.git
   cd umkm-desa
   npm install
   ```

2. Salin `.env.example` menjadi `.env` lalu isi. `DATABASE_URL` harus ada di
   `.env` (bukan hanya `.env.local`) karena Prisma CLI hanya membaca `.env`.

   | Variabel | Keterangan |
   | --- | --- |
   | `DATABASE_URL` | URL PostgreSQL |
   | `AUTH_SECRET` | Rahasia sesi. Buat dengan `npx auth secret` |
   | `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Akun Cloudinary |
   | `NEXT_PUBLIC_SITE_NAME` | Nama situs (default `AsliSini`) |
   | `NEXT_PUBLIC_ADMIN_WA` | WhatsApp admin, format `08...` atau `62...` |
   | `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_NAME` | Hanya untuk membuat admin pertama |

   Nama dan kontak admin bisa diganti per desa lewat env, tanpa edit kode.

3. Terapkan migrasi database

   ```bash
   npm run db:migrate
   ```

4. Buat admin pertama (password minimal 8 karakter dan memuat angka)

   ```bash
   npm run db:seed
   ```

   Aman dijalankan ulang: user yang sudah ada hanya dijadikan ADMIN, passwordnya tidak diubah.

5. Jalankan

   ```bash
   npm run dev
   ```

## 🧪 Pengecekan

```bash
npm run lint
npm run typecheck
npm test
```

## 🚀 Deploy

Set semua env di atas pada hosting, lalu jalankan `npm run db:migrate` pada setiap rilis
yang menyertakan migrasi baru. Pastikan `AUTH_SECRET` terisi, karena tanpa itu login gagal.

## 🔐 Catatan Keamanan

- Harga, nama produk, dan stok pada pesanan selalu dihitung ulang di server.
- Rate limit login, registrasi, dan upload disimpan di memori proses. Cukup untuk satu
  instance, tetapi tidak dibagi antar instance (mis. serverless). Pakai Redis jika skala membesar.
- Password sementara untuk user buatan admin hanya ditampilkan sekali; user disarankan
  menggantinya lewat halaman pengaturan.

## ⚖️ Lisensi

Project ini dilisensikan di bawah **MIT License**. Kamu bebas menggunakan, menyalin, dan memodifikasi project ini untuk keperluan edukasi atau pemberdayaan UMKM lainnya.

---

## ☕ Dukung Project Ini

Jika platform **AsliSini** ini membantu kamu atau kamu ingin mengapresiasi kerja keras saya selama masa KKN ini, kamu bisa traktir saya kopi untuk menemani koding di malam hari:

[![Dukung via Saweria](https://img.shields.io/badge/Saweria-Dukung%20Saya-orange?style=for-the-badge&logo=target)](https://saweria.co/ruspian)

_Dukungan kamu sangat berarti untuk pengembangan fitur-fitur baru di masa depan!_

## 🤝 Kontak & Dukungan

Jika ada kendala dalam penggunaan atau instalasi platform AsliSini, silakan hubungi:

- **Developer:** Ruspian Majid

- **Email:** ruspianntb@gmail.com

- **GitHub:** github.com/ruspian

---

Dibuat dengan 🧡 oleh Ruspian Majid
