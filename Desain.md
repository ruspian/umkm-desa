# Desain.md: Panduan UI/UX dan Animasi Landing Page AsliSini

## 1. Tujuan dan arah visual

Dokumen ini menjadi acuan desain untuk merombak tampilan web AsliSini (platform UMKM desa digital) agar tampil profesional, berkarakter, dan otentik, bebas dari kesan generik ala template AI. Identitas visual mengacu pada gaya ilustrasi vektor datar dengan garis tepi (outline) tebal berwarna arang gelap, sudut pandang miring yang ramah, bayangan datar minimal (flat shading), serta nuansa lokal hangat yang dipadukan dengan animasi makanan halus berbasis Anime.js di landing page.

## 2. Logo

![Logo AsliSini](public/brand/asli-sini-logo.png)

Lambang AsliSini adalah toko kecil beratap dengan kanopi belang oranye-merah, jendela etalase berisi hasil bumi, pintu yang terbuka, dan tunas daun di atap. Gambarnya memakai garis arang tebal dan warna datar, jadi sejalan dengan gaya di bagian 1.

Berkas dan pemakaian:

| Berkas | Dipakai untuk |
| --- | --- |
| `public/brand/asli-sini-logo.png` (1024 px, latar transparan) | Sumber utama, materi cetak, media sosial |
| `public/brand/asli-sini-logo-256.png` | Navbar, footer, dashboard (lewat `BrandMark`) |
| `app/icon.png` (512 px), `app/apple-icon.png` (180 px) | Favicon dan ikon layar utama |

Aturan:

- Komponen `BrandMark` (lambang saja) dan `BrandLockup` (lambang + nama situs) di `components/brand/`. Nama situs di samping lambang diambil dari pengaturan admin, jadi tiap instance bisa memakai namanya sendiri.
- Beri ruang kosong di sekeliling lambang minimal seperempat lebarnya. Jangan diputar, diregangkan, atau diberi bayangan tambahan.
- Di latar arang gelap, pakai lambang apa adanya (garis arang sudah menyatu dengan latar, kanopi oranye tetap terbaca). Teks nama situs berubah menjadi krem.
- Ukuran terkecil yang masih jelas: 28 px.

## 3. Prinsip anti-AI slop (wajib dipatuhi)

- Hindari gradien ungu/biru neon, efek glassmorphism berlebihan, atau glowing blob di latar belakang.
- Hindari tata letak 3 kartu simetris dengan ikon di dalam lingkaran yang berulang di setiap section. Gunakan ritme grid asimetris, bento layout proporsional, atau tata letak editorial.
- Hindari copywriting klise seperti "Revolusi Digital" atau "Solusi Terpadu Masa Depan". Gunakan bahasa Indonesia yang membumi dan hangat khas UMKM lokal (contoh: "Dari dapur desa, langsung ke meja makan").
- Gunakan ruang kosong (whitespace) yang lega agar foto produk dan elemen makanan menjadi pusat perhatian.
- Terapkan garis tepi tipis yang tegas (editorial border) dan bayangan datar yang solid (offset shadow halus), bukan bayangan kabur (soft drop shadow) yang berlapis.

## 4. Token warna dan tipografi

### Palet warna

| Token | Nilai | Dipakai untuk |
| --- | --- | --- |
| Oranye hangat (primary) | `#F28C28` | Tombol utama (CTA), highlight penting, aksen interaktif |
| Merah aksen (accent) | `#C92A2A` | Label promo, status "Tersedia Hari Ini", badge kategori |
| Krem lembut (background) | `#FFF8EB` | Latar belakang utama agar terasa hangat dan ramah |
| Arang gelap (foreground / ink) | `#1F1D1B` | Tipografi utama, ikon, garis tepi |
| Surface kartu | `#FFFFFF` atau `#FFF3DB` | Dengan border 1.5px solid `#1F1D1B` (atau `rgba(31, 29, 27, 0.14)`) |

### Tipografi

- **Heading:** font sans-serif geometris berkarakter tegas (Plus Jakarta Sans atau Bricolage Grotesque, weight 700-800, letter-spacing -0.02em).
- **Body:** font yang nyaman dibaca di layar (Inter atau DM Sans, weight 400-500).

## 5. Sistem animasi makanan (Anime.js)

Semua animasi harus mendukung nuansa menggugah selera, ringan, dan natural.

### A. Hero section: floating dan staggered food showcase

Elemen makanan utama masuk dari bawah dengan `translateY: [40, 0]`, `opacity: [0, 1]`, dan `scale: [0.92, 1]` memakai easing `spring(1, 80, 12, 0)` dengan `delay: stagger(120)`.

Setelah masuk, berikan efek mengambang (idle floating) pelan dan berbeda fase:

```js
anime({
  targets: '.food-float',
  translateY: [-6, 6],
  rotate: [-1.5, 1.5],
  duration: 3200,
  direction: 'alternate',
  loop: true,
  easing: 'easeInOutSine',
  delay: anime.stagger(400)
});
```

### B. Interaksi hover kartu produk

Saat kursor diarahkan ke kartu makanan/UMKM, gambar sedikit terangkat dan miring natural (`scale: 1.05`, `rotate: 2deg`), sementara label harga atau tombol pesan bergeser masuk secara halus.

### C. Scroll-triggered reveal

Gunakan `IntersectionObserver` untuk memicu animasi kemunculan berurutan (stagger) pada kartu produk saat pengguna menggulir ke bawah.

### D. Aksesibilitas dan performa

- Selalu hormati `prefers-reduced-motion`. Matikan animasi loop jika pengguna mengaktifkannya.
- Hanya animasikan properti ramah GPU: `transform` dan `opacity`.

## 6. Struktur landing page AsliSini

1. **Navbar ringkas:** logo AsliSini di kiri, navigasi bersih di tengah (Jelajah Produk, Kisah Desa, Mitra UMKM), dan 1 tombol CTA "Belanja Sekarang" di kanan.
2. **Hero section:** judul kuat di kiri + deskripsi singkat + tombol eksplorasi. Di kanan, komposisi dinamis makanan lokal dengan animasi spring dan floating dari Anime.js.
3. **Etalase produk pilihan (asymmetric / bento grid):** produk unggulan lengkap dengan nama penjual/desa, harga, dan indikator kesegaran.
4. **Kisah di balik dapur desa:** split layout menampilkan pelaku UMKM asli dengan kutipan singkat yang autentik.
5. **Footer bersih:** informasi kontak, tautan cepat, dan ajakan bergabung bagi pelaku UMKM desa.

> Marquee kategori yang sebelumnya ada di antara hero dan etalase sudah dihapus (lihat bagian 8).

## 7. Standar implementasi teknis

- Gunakan React / Next.js + TypeScript + Tailwind CSS yang modular dan responsif (mobile-first).
- Inisialisasi Anime.js di dalam `useEffect` dan lakukan cleanup (`anime.remove(...)`) saat komponen unmount.
- Hindari penggunaan tipe `any` pada TypeScript.

---

## 8. Catatan penerapan di repo ini

Bagian ini menjelaskan bagaimana panduan di atas diwujudkan di kode, supaya perubahan berikutnya konsisten.

### Token

Semua warna ada di `app/globals.css`.

- `brand-50` sampai `brand-950`: skala oranye. `brand-500` = `#F28C28`. Untuk teks dan tautan di atas krem pakai `brand-600` atau `brand-700` supaya kontrasnya cukup.
- `cabai-100/500/600`: merah aksen (`cabai-500` = `#C92A2A`).
- `cream`, `crust`: krem `#FFF8EB` dan `#FFF3DB`.
- `ink`: arang untuk garis dan bayangan. `ink-fixed` bernilai sama dan dipakai untuk teks di atas tombol oranye (dan latar arang), supaya maksudnya jelas di kode.
- Utilitas `pop-card` (border 1.5px + bayangan datar bergeser 4px) dan `pop-btn` (3px, bergeser saat hover dan ditekan).
- Hanya ada mode terang. Mode gelap dan tombol pengalihnya sudah dihapus (lihat di bawah), jadi tidak perlu menulis varian `dark:`.

### Tipografi

Bricolage Grotesque untuk judul (`font-display`, semua `h1`-`h3`) dan Plus Jakarta Sans untuk isi (`font-sans`). Keduanya dimuat lewat `next/font/google` di `app/layout.tsx`. Panduan menyebut Inter atau DM Sans sebagai pilihan body, tetapi Plus Jakarta Sans dipertahankan agar sama dengan font judul keluarga geometris dan tidak memuat tiga keluarga font.

### Animasi (Anime.js v5)

Proyek memakai `animejs` v5, yang API-nya berbeda dari contoh v3 di bagian 5:

| Panduan (v3) | Di repo (v5) |
| --- | --- |
| `anime({ targets })` | `animate(targets, params)` |
| `easing: 'easeInOutSine'` | `ease: 'inOutSine'` |
| `easing: 'spring(1, 80, 12, 0)'` | `ease: spring({ mass: 1, stiffness: 80, damping: 12 })` |
| `direction: 'alternate'` | `alternate: true` |
| `anime.stagger(120)` | `stagger(120)` |
| `anime.remove(...)` di cleanup | `scope.revert()` dan `animation.revert()` |

Letaknya di `components/home/Hero.tsx`: judul naik per kata, tiga kartu makanan masuk dengan pegas dan stagger 120 ms, lalu tiap kartu mengambang (`data-anim="float"`, stagger 400 ms). Mengambang berhenti saat hero keluar layar. Pengguna dengan `prefers-reduced-motion` melihat halaman statis. Hover kartu (scale 1.1 dan rotate 2 derajat) memakai CSS transform.

Loading halaman (`app/loading.tsx`, `components/UniversalSkeleton.tsx`) memakai maskot logo yang melenggang pelan (`animate-bob`) dan kerangka kartu yang bentuknya sama dengan kartu produk asli.

### Peta bagian landing page ke komponen

| Bagian | Komponen |
| --- | --- |
| Navbar | `components/Navbar.tsx` (tautan: `/#produk`, `/#kisah`, `/#gabung`) |
| Hero | `components/home/Hero.tsx`, ilustrasi cadangan di `components/home/FoodArt.tsx` |
| Etalase bento | `components/HomeClient.tsx` + `components/home/ProductCard.tsx` |
| Kisah di balik dapur desa | `components/home/KisahToko.tsx` |
| Ajakan bergabung | bagian `#gabung` di `components/HomeClient.tsx` |
| Footer | `components/Footer.tsx` |

### Hal yang sengaja berbeda dari panduan

- **Isi hero:** tiga kartu bertumpuk di atas piringan oranye. Foto produk asli penjual dipakai kalau ada minimal 3 produk unggulan berfoto. Kalau belum, tampil ilustrasi makanan bergaris arang buatan sendiri.
- **Tanpa marquee dan tanpa galeri geser:** keduanya sempat dibuat, lalu dihapus karena terasa ramai dan tidak menambah informasi.
- **Tanpa mode gelap:** palet krem, garis arang, dan bayangan datar dirancang untuk latar terang. Satu tema berarti satu tampilan yang diuji.
- **Kisah di balik dapur desa:** belum ada foto pelaku UMKM dan kutipan resmi, jadi bagian ini menampilkan satu toko terverifikasi sungguhan (logo dan deskripsi yang ditulis penjualnya sendiri). Tidak ada kutipan karangan. Kalau belum ada toko yang memenuhi syarat, bagian ini tidak tampil.
- **Indikator kesegaran:** belum ada data tanggal panen atau produksi di database. Sementara dipakai label "Baru masuk" pada produk terbaru. Kalau kolom itu ditambahkan, ganti label di `ProductCard`.
- **Scroll reveal (bagian 5C):** belum diterapkan. Etalase dibiarkan statis supaya hanya hero yang punya satu adegan animasi utama.
- **Kolom pencarian:** tetap ada, dibuka lewat ikon kaca pembesar di navbar.
