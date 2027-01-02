# Failover Proxmox ke Vercel (Cloudflare Worker)

Worker ini berdiri di depan domain. Selama server sendiri (Proxmox) hidup, semua lalu lintas ke sana.
Kalau server itu mati, Worker mengulang permintaan yang sama ke Vercel. Begitu server hidup lagi,
lalu lintas kembali ke sana sendiri. Gratis (paket Free Workers: 100.000 permintaan per hari).

```
Pengunjung --> Cloudflare --> Worker --> Tunnel --> Proxmox        (normal)
                                  \--> umkm-desa-nine.vercel.app   (Proxmox mati)
```

Header `x-served-by` pada setiap jawaban menunjukkan siapa yang melayani: `proxmox` atau `vercel`.

## Aturan pindah

| Kondisi | Permintaan baca (GET) | Permintaan ubah data (POST) |
| --- | --- | --- |
| Tunnel mati atau aplikasi mati (502, 521, 522, 523, 530) | pindah ke Vercel | pindah ke Vercel |
| Lambat atau rusak di tengah (503, 504, 520, 524 sampai 527), atau tidak menjawab 10 detik | pindah ke Vercel | tidak diulang, supaya pesanan tidak terproses dua kali |
| Koneksi putus | pindah ke Vercel | tidak diulang |
| Error aplikasi (500) | tetap, bug tidak ditutupi | tetap |
| Keduanya mati (Proxmox dan Vercel) | halaman "Mohon maaf" dari Worker | pesan singkat, tidak diulang |

## Prasyarat

- Domain sudah memakai nameserver Cloudflare dan tunnel sudah jalan (lihat README utama, bagian
  "Server sendiri"). Hostname tunnel di bawah ditulis `aslisini.my.id`; ganti kalau pakai subdomain.
- Di **Vercel**, env berikut sama persis dengan di server sendiri:
  - `DATABASE_URL`
  - `AUTH_SECRET`, supaya pengguna tidak logout saat pindah server
  - `AUTH_URL` = `https://aslisini.my.id`. Nilai ini ikut dibaca saat build, jadi **Redeploy** setelah
    mengisinya.
  - env lain (Cloudinary, SMTP, `NEXT_PUBLIC_*`) juga sama.
- Domain **tidak** ditambahkan ke project Vercel. Worker memanggil alamat `vercel.app`.

## Pasang Worker

1. Dasbor Cloudflare, **Workers & Pages**, **Create**, **Create Worker**. Beri nama
   `aslisini-failover`, lalu **Deploy**.
2. Tekan **Edit code**, hapus isinya, tempel seluruh isi [`worker.js`](./worker.js), lalu **Deploy**.
3. Buka **Settings**, **Domains & Routes**, **Add**, **Route**. Isi Route `aslisini.my.id/*`, Zone
   `aslisini.my.id`. Ubah **Failure mode** menjadi **Fail open**, supaya kalau jatah Worker habis
   permintaan tetap sampai ke Proxmox.
4. (Opsional) Kalau alamat Vercel-mu bukan `umkm-desa-nine.vercel.app`, buka **Settings**,
   **Variables and Secrets**, tambahkan variabel teks `BACKUP_ORIGIN` berisi alamat lengkapnya
   (`https://...`).

## Uji

Dari terminal mana pun:

```bash
curl -sI https://aslisini.my.id | grep -i x-served-by      # x-served-by: proxmox
```

Matikan tunnel di server (hanya tunnel, aplikasi tetap hidup):

```bash
docker compose stop cloudflared
curl -sI https://aslisini.my.id | grep -i x-served-by      # x-served-by: vercel
```

Buka situs di HP, coba login dan lihat produk. Lalu hidupkan lagi dan pastikan kembali ke Proxmox:

```bash
docker compose start cloudflared
```

## Hal yang perlu diketahui

- **Kode dua server harus sama.** Setelah merge ke `main`, jalankan `git pull && docker compose up -d --build`
  di Proxmox. Kalau versinya beda, file JS bisa 404 sebentar saat pindah, dan biasanya halaman muat ulang sendiri.
- **Vercel Hobby punya batas pemakaian** (kira-kira 1 juta panggilan fungsi dan 100 GB transfer per
  bulan). Untuk cadangan cukup. Kalau Proxmox sering mati berhari-hari, pertimbangkan paket Pro.
- Perubahan di `worker.js` tidak otomatis naik. Tempel ulang dan **Deploy** di dasbor.
- Worker tidak memeriksa kesehatan secara berkala. Setiap permintaan mencoba Proxmox dulu. Tunnel
  yang mati biasanya langsung menjawab dengan error, jadi tambahan waktunya singkat. Kalau
  aplikasi hidup tapi macet, tunggunya sampai 10 detik sebelum pindah.
