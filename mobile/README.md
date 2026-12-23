# Aplikasi Android (APK)

APK ini adalah pembungkus tipis: ia membuka situs produksi di dalam aplikasi (Capacitor), jadi
semua fitur dan perbaikan di situs langsung ikut tanpa perlu membuat APK baru. APK baru hanya
perlu dibuat kalau nama aplikasi, ikon, alamat situs, atau pembungkusnya berubah.

Kalau HP tidak punya koneksi, aplikasi menampilkan halaman "Tidak ada koneksi" dengan tombol
coba lagi. Belanja dan kelola toko tetap butuh internet.

## Cara membuat APK

APK dibangun di GitHub Actions, tanpa Android Studio.

1. Buka repo di GitHub, tab **Actions**, pilih **Build APK**, tekan **Run workflow**.
2. Isi **release_tag** (contoh `apk-1.0.0`) agar APK terbit di halaman **Releases** dan mudah
   diunduh dari HP. Kosongkan kalau hanya ingin artifact (berkas zip di halaman run).
3. Tunggu sekitar 5 sampai 10 menit. Unduh `AsliSini.apk`, buka di HP Android, dan izinkan
   pemasangan dari sumber ini kalau diminta.

## Pengaturan (opsional)

Atur di repo: Settings > Secrets and variables > Actions > **Variables**.

| Variabel | Fungsi | Bawaan |
| --- | --- | --- |
| `APP_URL` | Alamat situs yang dibuka APK | `https://umkm-desa-nine.vercel.app` |
| `APP_NAME` | Nama di layar HP | `AsliSini` |
| `APP_ID` | ID paket Android (huruf kecil, titik, tanpa spasi) | `com.asli.sini` |

Satu kode bisa dibuatkan APK untuk instance lain: ganti `APP_URL`, `APP_NAME`, dan `APP_ID`.
Ganti `APP_ID` berarti aplikasi baru di mata Android (tidak menimpa yang lama).

## Tanda tangan APK

- **Tanpa pengaturan**: APK ditandatangani dengan kunci bawaan repo (`signing/debug.keystore`).
  Kuncinya tetap sama di setiap build, jadi APK baru bisa dipasang menimpa yang lama tanpa
  uninstall. Kunci ini bukan rahasia, jadi cukup untuk dibagikan langsung (sideload), bukan untuk
  Play Store.
- **Untuk Play Store atau kunci milik sendiri**: buat keystore, lalu isi **Secrets**
  `ANDROID_KEYSTORE_BASE64` (isi berkas keystore dalam base64), `ANDROID_KEYSTORE_PASSWORD`,
  `ANDROID_KEY_ALIAS`, dan `ANDROID_KEY_PASSWORD`. Workflow otomatis membangun versi release.
  Simpan keystore baik-baik: kalau hilang, aplikasi tidak bisa di-update.

## Membangun di komputer sendiri (opsional)

Butuh Node 24, JDK 21, dan Android SDK.

```bash
cd mobile
npm ci
node scripts/prepare-www.mjs
npx cap add android
npm run android:icons
npx cap sync android
node scripts/patch-gradle.mjs
cd android && ./gradlew assembleDebug
```

Folder `android/` dibuat ulang setiap build dan tidak disimpan di git.

## Ikon dan splash

Sumbernya di `assets/` (dibuat dari logo di `public/brand`). Ganti berkas di sana lalu bangun ulang.
