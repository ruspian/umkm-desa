# AsliSini

Marketplace untuk pemilik usaha kecil (UMKM). Setiap penjual membuka toko sendiri, mengunggah
produk, dan menerima pesanan langsung lewat WhatsApp. Tidak ada keranjang pembayaran: pembeli
memilih barang, sistem mencatat pesanan dan membuka chat WhatsApp ke penjual dengan pesan yang
sudah terisi.

Satu kode bisa dipasang untuk banyak pemilik: setiap pemasangan (instance) punya deployment dan
database sendiri, dan nama situs serta nomor WhatsApp admin diatur dari panel admin.

## Fitur

**Pembeli**
- Jelajah produk (`/produk`) dengan pencarian, filter kategori dan urutan, halaman toko publik
  (`/seller/nama-toko`) dan papan Mitra UMKM (`/mitra`).
- Keranjang per toko. **Login tidak wajib**: pembeli cukup mengisi nama dan nomor WhatsApp.
- Pesanan mendapat kode pendek (contoh `#K3X9A`) yang ikut di pesan WhatsApp, supaya chat bisa
  dicocokkan dengan pesanan.
- Pembeli yang login melihat riwayat pesanannya di `/pesanan`.

**Penjual**
- Daftar mandiri lalu isi profil toko. Toko tampil ke publik setelah diverifikasi admin.
- Kelola produk (stok, harga, diskon, foto), terima dan konfirmasi pesanan. Stok baru berkurang
  saat penjual mengonfirmasi pesanan. Pesanan menunggu yang tidak diproses dalam 2 hari batal
  otomatis.
- Masa aktif toko dan kuota produk bisa diatur admin per toko (model berlangganan).
- Link toko mudah dibagikan ke WhatsApp.

**Admin**
- Kurasi toko dan produk, kelola pengguna, atur masa aktif dan kuota, buat link reset password
  untuk pengguna yang lupa, mode maintenance, dan pengaturan situs.

**Teknis**
- Harga, nama dan stok pada pesanan selalu dihitung ulang di server.
- Pembatasan percobaan (rate limit) untuk login, daftar, reset password, upload dan pesanan,
  disimpan di database sehingga berlaku di semua instance serverless.
- Pratinjau link saat dibagikan (Open Graph), `sitemap.xml` dan `robots.txt`.
- Hanya tema terang. Animasi mengikuti `prefers-reduced-motion`.

## Stack

| Bagian | Pilihan |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Database | PostgreSQL (mis. Neon) dengan Prisma 6 |
| Login | Auth.js v5 (next-auth beta), sesi JWT, peran USER/PENJUAL/ADMIN |
| Validasi | Zod 4 |
| Foto | Cloudinary (upload bertanda tangan dari server) |
| Tampilan | Tailwind CSS 4, anime.js untuk animasi, sonner untuk notifikasi |
| Tes | Vitest |

Panduan visual (warna, huruf, komponen, animasi) ada di [Desain.md](Desain.md).

## Struktur folder

```text
app/          halaman dan layout (App Router); (public) untuk pengunjung, toko/ dan admin/ untuk panel
components/   komponen UI; ui/ berisi dasar (Button, Input), motion/ berisi animasi
lib/          server actions (action.ts), auth, zod, aturan pesanan (order.ts), helper
prisma/       skema, migrasi, seed, skrip reset password admin
scripts/      migrate.mjs (migrasi saat build produksi)
store/        state keranjang (zustand)
tests/        unit test
types/        definisi TypeScript
```

## Instalasi lokal

1. Clone dan install

   ```bash
   git clone https://github.com/ruspian/umkm-desa.git
   cd umkm-desa
   npm install
   ```

2. Salin `.env.example` menjadi `.env` lalu isi. `DATABASE_URL` harus ada di `.env`
   (bukan hanya `.env.local`) karena Prisma CLI hanya membaca `.env`.

   | Variabel | Keterangan |
   | --- | --- |
   | `DATABASE_URL` | URL PostgreSQL |
   | `AUTH_SECRET` | Rahasia sesi. Buat dengan `npx auth secret` |
   | `AUTH_URL` | Opsional. Alamat situs; dipakai juga untuk sitemap dan pratinjau link. Di Vercel otomatis memakai domain produksi |
   | `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Akun Cloudinary |
   | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Opsional. Akun SMTP untuk email verifikasi dan lupa password (lihat "Email"). Kalau kosong, fitur email mati dan lupa password lewat WhatsApp admin |
   | `NEXT_PUBLIC_SITE_NAME`, `NEXT_PUBLIC_ADMIN_WA` | Opsional, nilai awal saja. Yang dipakai situs adalah isian di Admin > Konfigurasi > Umum |
   | `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_NAME` | Hanya untuk membuat admin pertama |

3. Terapkan migrasi database

   ```bash
   npm run db:migrate
   ```

4. Buat admin pertama (kata sandi minimal 8 karakter dan memuat angka)

   ```bash
   npm run db:seed
   ```

   Aman dijalankan ulang: user yang sudah ada hanya dijadikan ADMIN, kata sandinya tidak diubah.

5. Jalankan

   ```bash
   npm run dev
   ```

## Skrip

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm run build` | Migrasi database lalu build produksi |
| `npm run lint`, `npm run typecheck`, `npm test` | Pengecekan sebelum merge |
| `npm run db:migrate` | Terapkan migrasi |
| `npm run db:seed` | Buat atau naikkan admin |
| `npm run admin:reset-password` | Atur ulang kata sandi satu akun dari terminal (lihat "Lupa kata sandi") |

## Mengelola toko

- **Daftar mandiri**: pengguna menekan "Daftar Sebagai Penjual" di beranda, langsung jadi
  penjual, lalu mengisi profil toko. Toko belum bisa berjualan sebelum admin memverifikasinya.
  Fitur ini bisa dimatikan di Admin > Konfigurasi > Umum (pendaftaran kembali lewat WhatsApp).
- **Masa aktif**: isi "Masa percobaan (hari)" di Konfigurasi untuk toko yang baru diverifikasi,
  lalu perpanjang per toko dari halaman detail toko di Admin > Kurasi Toko. Toko yang habis masa
  aktifnya disembunyikan dari publik dan tidak bisa menerima pesanan atau produk baru. Isi 0
  (bawaan) agar tidak ada batas waktu.
- **Kuota produk**: batas bawaan di Konfigurasi (kosong = tanpa batas), bisa diganti per toko.
- **Menghapus toko** ikut menghapus riwayat pesanannya. Pertimbangkan menonaktifkan masa
  aktifnya sebagai gantinya.

## Email

Isi lima variabel `SMTP_*` untuk mengaktifkan email otomatis:

- `SMTP_HOST` dan `SMTP_PORT` (465 memakai TLS langsung, 587 memakai STARTTLS), `SMTP_USER`,
  `SMTP_PASS`, dan `SMTP_FROM` (mis. `AsliSini <akun@gmail.com>`).
- Gmail: aktifkan verifikasi 2 langkah lalu buat **App Password**; pakai itu sebagai `SMTP_PASS`
  (bukan kata sandi Gmail). Host `smtp.gmail.com`, port `465`. Batas kirim Gmail kecil dan email
  bisa masuk spam, jadi untuk trafik besar pakai layanan SMTP khusus.
- Link di email memakai `AUTH_URL` (atau domain produksi Vercel), bukan header request.

Dengan email aktif: pendaftar menerima link verifikasi (berlaku 24 jam), akun yang belum
verifikasi melihat banner pengingat dan belum bisa membuka toko sendiri, dan `/lupa-password`
mengirim link reset ke email. Akun yang sudah ada sebelum fitur ini dianggap terverifikasi.

## Lupa kata sandi

- **Email aktif**: pengguna mengisi emailnya di `/lupa-password` dan menerima link reset
  (berlaku 1 jam, sekali pakai).
- **Email belum diatur, pengguna biasa dan penjual**: buka `/lupa-password` lalu hubungi admin lewat WhatsApp. Admin
  menekan tombol kunci di Admin > Pengguna dan mengirim link reset (berlaku 1 jam, sekali pakai,
  hanya hash-nya yang disimpan). Admin tidak pernah tahu kata sandi baru pengguna.
- **Admin sendiri**: dari terminal di folder project, jalankan
  `RESET_EMAIL=email-admin@contoh.id RESET_PASSWORD='<kata-sandi-baru>' npm run admin:reset-password`
  dengan `DATABASE_URL` yang benar. Kata sandi baru minimal 8 karakter dan memuat angka.

## Aturan pesanan

- Pesanan dibuat tanpa login. Satu pembeli maksimal 3 pesanan menunggu di satu toko.
- Penjual tidak bisa memesan dari tokonya sendiri.
- Pesanan menunggu batal otomatis setelah 2 hari. Pembatalan dijalankan saat halaman terkait
  dibuka atau saat pesanan dikonfirmasi, tanpa cron.
- Stok berkurang saat penjual mengonfirmasi, bukan saat pesanan dibuat.

## Deploy

Set semua env di atas pada hosting. Di Vercel, `npm run build` sudah menjalankan migrasi
produksi lebih dulu (`scripts/migrate.mjs`). Pastikan `AUTH_SECRET` terisi, karena tanpa itu
login gagal. Setelah deploy, cek `/sitemap.xml` dan `/robots.txt`.

## Aplikasi Android

Situs juga bisa dipasang sebagai aplikasi: dari Chrome lewat "Tambahkan ke layar utama" (PWA),
atau sebagai APK yang dibangun otomatis di GitHub Actions. Cara membuat APK ada di
[mobile/README.md](mobile/README.md).

## Pengecekan

```bash
npm run lint
npm run typecheck
npm test
```

CI di GitHub menjalankan ketiganya pada setiap pull request.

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
