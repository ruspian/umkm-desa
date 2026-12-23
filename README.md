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
   | `NEXT_PUBLIC_SITE_NAME`, `NEXT_PUBLIC_ADMIN_WA` | Opsional, nilai awal saja. Yang dipakai situs adalah isian di Admin > Konfigurasi > Umum |
   | `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_NAME` | Hanya untuk membuat admin pertama |

   Nama situs dan WhatsApp admin disimpan di database dan diubah pemilik instance dari
   panel admin kapan saja, tanpa edit kode atau deploy ulang. Satu kode bisa dipakai
   banyak desa: setiap desa punya deployment dan database sendiri.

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

## 🏪 Penjual, Masa Aktif, dan Kuota

- **Daftar mandiri**: pengguna menekan "Daftar Sebagai Penjual" di beranda, langsung jadi
  penjual, lalu mengisi profil toko. Toko belum bisa berjualan sebelum admin memverifikasinya.
  Fitur ini bisa dimatikan di Admin > Konfigurasi > Umum (pendaftaran kembali lewat WhatsApp).
- **Masa aktif**: isi "Masa percobaan (hari)" di Konfigurasi untuk toko yang baru diverifikasi,
  lalu perpanjang per toko dari Admin > Toko (+30/90/180/365 hari atau tanpa batas).
  Toko yang habis masa aktifnya disembunyikan dari publik dan tidak bisa menerima pesanan atau
  produk baru. Isi 0 (bawaan) agar tidak ada batas waktu. Toko lama tidak terpengaruh.
- **Kuota produk**: batas bawaan di Konfigurasi (kosong = tanpa batas), bisa diganti per toko.
- **Link toko**: setiap toko punya alamat `domain/nama-toko` dan tombol bagikan ke WhatsApp
  di dashboard penjual. Toko lama tetap bisa dibuka lewat slug lamanya.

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
- Rate limit login, registrasi, reset password, dan upload disimpan di database, jadi berlaku
  di semua instance serverless (Vercel).
- Password sementara untuk user buatan admin hanya ditampilkan sekali; user disarankan
  menggantinya lewat halaman pengaturan.
- Lupa password: user buka `/lupa-password` dan menghubungi admin lewat WhatsApp. Admin
  menekan tombol kunci di Admin > Pengguna, lalu mengirim link reset (berlaku 1 jam, sekali
  pakai, hanya hash-nya yang disimpan). Admin tidak pernah tahu password baru user.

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

## 🔑 Lupa password admin

Admin lain bisa membuatkan link reset dari halaman detail toko atau halaman Pengguna. Kalau tidak ada admin lain, ganti lewat terminal:

```bash
RESET_EMAIL=admin@contoh.id RESET_PASSWORD='<password-baru-1>' npm run admin:reset-password
```

## 🛒 Pesanan

Pembeli tidak wajib punya akun: cukup isi nama dan nomor WhatsApp di keranjang. Pesanan yang tidak diproses penjual dalam 2 hari dibatalkan otomatis. Stok baru berkurang saat penjual menekan Konfirmasi.
