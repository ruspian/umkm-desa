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
- Hindari copywriting klise seperti "Revolusi Digital" atau "Solusi Terpadu Masa Depan". Gunakan bahasa Indonesia yang membumi dan hangat khas UMKM lokal (contoh: "Dari tangan pembuatnya, langsung ke tanganmu").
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

1. **Navbar ringkas:** logo AsliSini di kiri, navigasi bersih di tengah (Jelajah Produk, Mitra UMKM), pencarian dan tombol Masuk di kanan. Di HP, dua tautan itu pindah ke baris sendiri di bawah logo.
2. **Hero section:** judul kuat di kiri + deskripsi singkat + dua tombol. Di kanan (layar lebar saja), animasi HP yang memperagakan pemesanan lewat AsliSini.
3. **Etalase produk pilihan (asymmetric / bento grid):** produk unggulan lengkap dengan nama penjual/desa, harga, dan indikator kesegaran.
4. **Kisah di balik toko:** split layout menampilkan pelaku UMKM asli dengan kutipan singkat yang autentik.
5. **Footer bersih:** informasi kontak, tautan cepat, dan ajakan bergabung bagi pelaku UMKM desa.

Halaman lain:

- **`/produk` (Jelajah Produk):** katalog lengkap dengan pencarian, kategori, urutan (terbaru, termurah, termahal), dan halaman. Pencarian di navbar selalu bermuara di sini.
- **`/mitra` (Mitra UMKM):** papan peringkat toko. Urutan: jumlah pembeli berbeda yang pesanannya sudah dikonfirmasi selesai (pesanan ulang pembeli yang sama dan pesanan dari toko sendiri tidak dihitung; lihat `lib/mitra-score.ts`), lalu jumlah produk tersedia, lalu nama. Tiga teratas tampil sebagai podium, sisanya sebagai daftar.
- **Satu tujuan, satu tombol:** "Jelajah Produk" (navbar) membuka katalog. Tombol "Daftar jadi penjual" di hero untuk penjual, "Cara belanja" untuk pembeli baru. Tidak ada lagi beberapa tombol berbeda yang berujung di tempat yang sama.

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

Letaknya di `components/home/Hero.tsx`: judul naik per kata, HP masuk dengan pegas, lalu HP mengambang pelan (`data-anim="float"`). Isi layar HP (`PhoneDemo.tsx`) berputar dalam satu timeline Anime.js sekitar 12 detik. Mengambang berhenti saat hero keluar layar. HP tampil di semua ukuran layar (di bawah judul pada layar kecil). Pengguna dengan `prefers-reduced-motion` melihat layar HP bergantian pelan (tanpa jari dan gerakan) setiap 3,5 detik. Hover kartu (scale 1.1 dan rotate 2 derajat) memakai CSS transform.

Loading halaman (`app/loading.tsx`, `components/UniversalSkeleton.tsx`) memakai maskot logo yang melenggang pelan (`animate-bob`) dan kerangka kartu yang bentuknya sama dengan kartu produk asli.

### Peta bagian landing page ke komponen

| Bagian | Komponen |
| --- | --- |
| Navbar | `components/Navbar.tsx` (tautan: `/produk`, `/mitra`) |
| Hero | `components/home/Hero.tsx`, animasi HP di `components/home/PhoneDemo.tsx` (ilustrasi makanan di `FoodArt.tsx`) |
| Katalog | `app/(public)/produk/page.tsx` |
| Papan peringkat | `app/(public)/mitra/page.tsx`, tampilan di `components/home/MitraBoard.tsx` |
| Etalase bento | `components/HomeClient.tsx` + `components/home/ProductCard.tsx` |
| Kisah di balik toko | `components/home/KisahToko.tsx` |
| Ajakan bergabung | bagian `#gabung` di `components/HomeClient.tsx` |
| Footer | `components/Footer.tsx` |

### Hal yang sengaja berbeda dari panduan

- **Isi hero:** animasi HP (pilih produk, masuk keranjang, tambah jumlah, kirim lewat WhatsApp, balasan penjual). Kartu makanan dan foto produk sudah tidak dipakai di hero. Animasi HP hanya tampil di layar lebar; di HP, hero berisi teks dan tombol.
- **Tanpa marquee dan tanpa galeri geser:** keduanya sempat dibuat, lalu dihapus karena terasa ramai dan tidak menambah informasi.
- **Tanpa mode gelap:** palet krem, garis arang, dan bayangan datar dirancang untuk latar terang. Satu tema berarti satu tampilan yang diuji.
- **Pesan WhatsApp:** hanya salam, nama barang, dan jumlah (contoh: `Assalamualaikum, saya mau pesan:` lalu `- Keripik Pisang x2`). Dibuat oleh `buildOrderMessage` di `lib/wa.ts`.
- **Kisah di balik toko:** belum ada foto pelaku UMKM dan kutipan resmi, jadi bagian ini menampilkan satu toko terverifikasi sungguhan (logo dan deskripsi yang ditulis penjualnya sendiri). Tidak ada kutipan karangan. Kalau belum ada toko yang memenuhi syarat, bagian ini tidak tampil.
- **Indikator kesegaran:** belum ada data tanggal panen atau produksi di database. Sementara dipakai label "Baru masuk" pada produk terbaru. Kalau kolom itu ditambahkan, ganti label di `ProductCard`.
- **Scroll reveal (bagian 5C):** belum diterapkan. Etalase dibiarkan statis supaya hanya hero yang punya satu adegan animasi utama.
- **Kolom pencarian:** tetap ada, dibuka lewat ikon kaca pembesar di navbar.

## Sistem animasi (seluruh situs)

- `components/motion/RevealObserver.tsx` dipasang sekali di `app/layout.tsx`. Elemen apa pun yang diberi atribut `data-reveal` tersembunyi lewat CSS lalu naik dan muncul saat masuk layar; elemen yang muncul bersamaan masuk berurutan (jeda 70 ms). Varian: `data-reveal="up"` (bawaan), `"fade"`, `"left"`, `"pop"` (membesar dengan pegas). Kalau JavaScript gagal, aturan cadangan CSS memunculkannya setelah 4 detik.
- `app/template.tsx` memudarkan isi halaman setiap pindah halaman.
- `components/motion/AnimatedNumber.tsx` menghitung angka naik (statistik admin dan toko, total keranjang).
- Bilah samping panel (`components/PanelSidebar.tsx`) memakai `animate-slide-in`; keranjang memakai `animate-bump` saat jumlah berubah dan baris menghilang sebelum dihapus; halaman 404 dan 403 (`components/ErrorScene.tsx`) memakai pegas anime.js.
- Semua animasi mati otomatis untuk pengguna dengan `prefers-reduced-motion`.
- Admin dan panel penjual memakai gaya yang sama dengan etalase: kartu `pop-card`, tombol `pop-btn`, judul `font-display`, label kalimat biasa (tanpa huruf kapital semua dan tanpa kata beraksen warna).

### Urutan etalase yang adil (`lib/etalase.ts`)

Beranda dan katalog (`/produk`, urutan "Pilihan") tidak memakai "terbaru" mentah, supaya satu toko yang
mengunggah banyak produk tidak menguasai halaman. Produk dibagi per toko dan ditampilkan bergiliran
(putaran pertama satu produk dari tiap toko, lalu putaran kedua, dst). Dalam satu putaran urutan toko
diundi berbobot: produk segar (paruh waktu 14 hari), produk diskon, dan toko baru (30 hari pertama)
mendapat bobot sedikit lebih besar, tanpa jaminan posisi. Seed undian berganti tiap 3 jam, jadi
eksposur bergilir namun halaman dan paginasi tetap stabil dalam satu jendela waktu. Bagian "kisah" di
beranda juga bergilir antar toko.
