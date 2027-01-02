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
   | `CRON_SECRET` | Opsional. Mengaktifkan pengingat masa aktif toko lewat email (lihat "Email") |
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

Email dipakai untuk dua hal: **verifikasi akun saat daftar** dan **link reset kata sandi**.
Semuanya memakai SMTP dan hanya aktif kalau variabel `SMTP_*` diisi. Kalau kosong, web tetap
jalan seperti biasa (tanpa verifikasi, reset lewat WhatsApp admin).

### Cara kerja SMTP

SMTP (*Simple Mail Transfer Protocol*) adalah "jalur pos" standar untuk mengirim email. Web ini
tidak punya server email sendiri; ia **menumpang akun email yang sudah ada** (Gmail, email hosting,
atau layanan SMTP):

1. Pengguna melakukan sesuatu yang butuh email (daftar, atau menekan "Kirim link reset").
2. Server web (di Vercel) membuat link berisi kunci acak sekali pakai. Yang disimpan di database
   hanya hash-nya, jadi kunci asli hanya ada di email.
3. Server membuka koneksi terenkripsi ke `SMTP_HOST:SMTP_PORT`, masuk memakai `SMTP_USER` dan
   `SMTP_PASS`, lalu menyerahkan pesan ke server email itu (`lib/mail.ts`, memakai nodemailer).
4. Server email (misal Gmail) mengantarkan pesan ke kotak masuk pengguna. Pengirim yang tampil
   adalah `SMTP_FROM`.
5. Pengguna membuka link dan menekan tombol di halaman; kuncinya dicocokkan dengan hash di database
   lalu langsung dihapus supaya tidak bisa dipakai dua kali.

Kalau pengiriman gagal (kredensial salah, kuota habis), pendaftaran dan permintaan reset tidak ikut
gagal; error dicatat di log Vercel dan pengguna bisa meminta kirim ulang.

### Variabel yang perlu diisi

Isi di Vercel (Project > Settings > Environment Variables), lalu **Redeploy**. Jangan taruh nilainya
di GitHub atau di chat.

| Variabel | Isi |
|---|---|
| `SMTP_HOST` | Alamat server SMTP, mis. `smtp.gmail.com` |
| `SMTP_PORT` | `465` (TLS langsung) atau `587` (STARTTLS) |
| `SMTP_USER` | Akun yang dipakai masuk, biasanya alamat emailnya |
| `SMTP_PASS` | Kata sandi SMTP. Untuk Gmail: **App Password**, bukan kata sandi Gmail |
| `SMTP_FROM` | Nama dan alamat pengirim, mis. `AsliSini <akun@gmail.com>` |

Link di email memakai `AUTH_URL` (atau domain produksi Vercel), bukan header request, supaya tidak
bisa dibelokkan ke domain lain.

### Cara mendapat kredensial

**Gmail (paling mudah untuk mulai)**

1. Buka myaccount.google.com > **Keamanan**, aktifkan **Verifikasi 2 Langkah**.
2. Buka myaccount.google.com/apppasswords, beri nama (mis. "AsliSini"), klik **Buat**.
3. Salin 16 huruf yang muncul (hanya tampil sekali; spasi boleh dibuang) dan jadikan nilai `SMTP_PASS`.
4. `SMTP_HOST` = `smtp.gmail.com`, `SMTP_PORT` = `465`, `SMTP_USER` = alamat Gmail, `SMTP_FROM` =
   `AsliSini <alamat-gmail-kamu>`.

Menu App Password tidak muncul kalau verifikasi 2 langkah belum aktif atau akun dikelola kantor/sekolah.

**Email hosting domain sendiri** (mis. `info@domainanda.id`): buka cPanel > Email Accounts >
*Connect Devices*. Biasanya host `mail.domainanda.id`, port `465`, user dan kata sandi sama dengan
akun email itu.

**Layanan SMTP khusus** (Brevo, Mailgun, dll.): cocok kalau pengguna sudah banyak. Ambil host, port,
user, dan kunci SMTP dari dasbor layanannya; kodenya tidak perlu diubah.

### Batasan dan tips

- Gmail pribadi dibatasi sekitar 500 email per hari dan email-nya sering masuk **spam**. Cukup untuk
  tahap awal; untuk trafik besar pakai layanan SMTP khusus dengan domain sendiri.
- Setelah mengisi variabel dan redeploy, tes dengan mendaftarkan akun baru (pakai email lain) dan
  coba "Lupa kata sandi". Cek folder spam kalau tidak masuk.
- Kalau email tidak terkirim, lihat log di Vercel (Logs) dan cari `MAIL_SEND_ERROR`; pesannya biasanya
  menyebut penyebabnya (login ditolak, port salah, dll.).

### Perilaku di aplikasi (email aktif)

- Pendaftar menerima link verifikasi (berlaku 24 jam, sekali pakai).
- Akun yang belum verifikasi melihat banner pengingat dengan tombol kirim ulang (maks 3 kali per
  jam) dan belum bisa membuka toko sendiri. Login tetap boleh.
- `/lupa-password` mengirim link reset ke email (berlaku 1 jam, sekali pakai). Jawabannya selalu
  sama untuk email terdaftar maupun tidak, dan dibatasi per email dan per IP.
- Akun yang sudah ada sebelum fitur ini dianggap terverifikasi.
- Pengguna yang resmi jadi penjual (lewat "Daftar jadi penjual") menerima email selamat datang
  berisi ajakan melengkapi profil toko.

### Pengingat masa aktif toko

Toko yang masa aktifnya (`activeUntil`) akan habis dalam 3 hari menerima email pengingat sekali
(bukan setiap hari), berisi ajakan menghubungi admin lewat WhatsApp untuk perpanjang. Kalau masa
aktif lewat tanpa diperpanjang, toko otomatis disembunyikan dari daftar publik (tanpa email
tambahan saat itu terjadi).

Fitur ini butuh satu baris cron tambahan yang memanggil endpoint `GET
/api/cron/pengingat-masa-aktif` sekali sehari, dengan header `Authorization: Bearer <CRON_SECRET>`.
Tanpa `CRON_SECRET` diisi, endpoint ini selalu menolak (401) dan tidak ada email terkirim.

```bash
sudo crontab -e
```
```
0 8 * * * curl -s -H "Authorization: Bearer isi-CRON_SECRET-di-sini" https://aslisini.my.id/api/cron/pengingat-masa-aktif >> /var/log/asli-pengingat.log 2>&1
```
Ganti domain sesuai punyamu, dan samakan tokennya dengan `CRON_SECRET` di `.env`. Di Vercel (server
cadangan), bisa dipasang lewat Vercel Cron ([vercel.com/docs/cron-jobs](https://vercel.com/docs/cron-jobs))
kalau dibutuhkan, dengan endpoint dan secret yang sama.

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

## Server sendiri (Docker / Proxmox)

Web bisa dijalankan di server sendiri dengan Docker, misalnya di VM Proxmox, sebagai server utama
atau cadangan. Database tetap di Neon dan foto tetap di Cloudinary, jadi server tidak menyimpan
data apa pun dan boleh mati kapan saja tanpa ada yang hilang.

**Siapkan server**
1. Buat VM Debian/Ubuntu di Proxmox (VM lebih mudah daripada LXC untuk Docker), pasang Docker
   dan Docker Compose, lalu aktifkan agar jalan saat boot: `sudo systemctl enable docker`.
2. Ambil kodenya: `git clone https://github.com/ruspian/umkm-desa.git && cd umkm-desa`.
3. `cp .env.example .env` lalu isi semua nilainya. Gunakan nilai yang **sama persis** dengan
   di Vercel (terutama `DATABASE_URL`, `AUTH_SECRET`, `CLOUDINARY_API_SECRET`), supaya pengguna
   tetap login dan data sama kalau lalu lintas pindah antar server. Isi juga `AUTH_URL` dengan
   alamat publik situs.

**Jalankan**
```bash
docker compose up -d --build
```
Urutannya: migrasi database dijalankan dulu (layanan `migrate`), baru web (`app`) nyala di
`127.0.0.1:3000`. Build pertama beberapa menit dan butuh internet (mengunduh font dan paket).

**Buka ke internet tanpa membuka port router (Cloudflare Tunnel)**
1. Di dasbor Cloudflare: Zero Trust > Networks > Tunnels > buat tunnel, salin tokennya ke `.env`
   sebagai `TUNNEL_TOKEN`.
2. Tambahkan *public hostname* (domain web) dengan service `http://app:3000`.
3. Jalankan: `docker compose --profile tunnel up -d --build`.

**Cadangan otomatis ke Vercel**
Kalau server ini mati, lalu lintas bisa pindah ke Vercel secara otomatis lewat Cloudflare Worker
gratis. Panduannya ada di [workers/failover/README.md](workers/failover/README.md).

**Update ke versi terbaru**
```bash
git pull && docker compose --profile tunnel up -d --build
```

**Deploy otomatis**
Supaya server tidak tertinggal dari Vercel, skrip `scripts/deploy.sh` mengecek cabang `main` dan membangun
ulang kalau ada commit baru. Tanpa perubahan, skrip langsung selesai tanpa melakukan apa-apa. Pasang lewat
cron milik root (ganti path sesuai lokasi folder di servermu):
```bash
sudo crontab -e
```
```
* * * * * bash /home/pian/umkm-desa/scripts/deploy.sh >> /var/log/asli-deploy.log 2>&1
```
Cara kerjanya:
- Setiap menit: `git fetch`, bandingkan dengan `origin/main`, dan kalau berbeda, `git merge --ff-only`
  lalu `docker compose --profile tunnel up -d --build`.
- Setelah build, skrip menunggu container `app` sehat (maksimal 180 detik). Kalau tidak sehat, skrip kembali ke
  commit sebelumnya dan tidak mengulang commit yang gagal itu sampai ada commit baru.
- Kalau build gagal, container lama tetap berjalan, jadi web tidak mati.
- Hanya satu deploy berjalan pada satu waktu.
- Lihat hasilnya dengan `tail -f /var/log/asli-deploy.log`.

Pengaturan lewat variabel lingkungan di baris cron: `DEPLOY_BRANCH` (bawaan `main`) dan
`DEPLOY_HEALTH_TIMEOUT` (detik, bawaan 180).

Yang tidak ikut otomatis: perubahan di `.env`. Setelah mengubah `.env`, jalankan
`docker compose --profile tunnel up -d --force-recreate` sendiri. Folder harus bersih dari perubahan lokal
pada berkas yang ikut berubah di `main`, kalau tidak penggabungan ditolak dan log menunjukkan galatnya.

**Catatan**
- Perubahan `NEXT_PUBLIC_*` butuh build ulang (`--build`) karena nilainya ditanam saat build.
- Kalau server dan Vercel sama-sama menjalankan migrasi, tidak masalah: migrasi aman diulang.
- Tidak ada cadangan data di server ini. Aktifkan backup di Neon.
- Cek status: `docker compose ps` dan `docker compose logs -f app`.
- **Kenapa tiap menit, bukan tiap 5 menit:** Vercel memigrasi skema Neon (database bersama) begitu
  build production-nya sendiri selesai, yang biasanya lebih cepat dari server ini menyelesaikan
  build+healthcheck-nya. Selama jeda itu, server ini masih menjalankan kode lama di atas skema yang
  sudah berubah, dan bisa sempat menampilkan error di halaman yang terkena perubahan. Polling tiap
  menit memperpendek jeda itu jadi paling lama sekitar 1 menit (plus waktu build). Skrip ini aman
  dijalankan sesering apa pun (lihat komentar di `scripts/deploy.sh`), jadi tidak masalah dipercepat.
  Selama jeda itu pun, `app/error.tsx` dan `app/global-error.tsx` sudah mencoba memuat ulang
  halaman secara otomatis beberapa kali sebelum menampilkan pesan error ke pengunjung.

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
