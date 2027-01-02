// Cloudflare Worker: failover dari server sendiri (Proxmox) ke Vercel.
//
// Alur: permintaan diteruskan ke server utama (lewat Cloudflare Tunnel). Kalau
// server utama tidak terjangkau, permintaan yang sama diulang ke Vercel. Begitu
// server utama hidup lagi, lalu lintas kembali ke sana dengan sendirinya.
//
// Cara memasang: lihat workers/failover/README.md. Berkas ini ditempel apa
// adanya di editor Worker Cloudflare, jadi tidak boleh mengimpor apa pun.

// Alamat cadangan. Bisa diganti lewat variabel Worker BACKUP_ORIGIN.
const DEFAULT_BACKUP_ORIGIN = "https://umkm-desa-nine.vercel.app";

// Server utama tidak terjangkau (tunnel mati, aplikasi mati). Permintaan yang
// mengubah data boleh diulang hanya untuk status ini, karena pasti belum
// sampai ke aplikasi, jadi tidak ada pesanan yang terproses dua kali.
const UNREACHABLE = new Set([502, 521, 522, 523, 530]);

// Lambat atau rusak di tengah jalan. Hanya diulang untuk permintaan baca.
const BROKEN = new Set([503, 504, 520, 524, 525, 526, 527]);

const READ_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

// Server utama yang tidak menjawab selama ini dianggap mati (permintaan baca)
const PRIMARY_TIMEOUT_MS = 10_000;

const shouldFallback = (method, status) =>
  UNREACHABLE.has(status) || (READ_METHODS.has(method) && BROKEN.has(status));

const fetchPrimary = async (request, isRead) => {
  if (!isRead) return fetch(request, { redirect: "manual" });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PRIMARY_TIMEOUT_MS);
  try {
    return await fetch(request, { redirect: "manual", signal: controller.signal });
  } finally {
    // Setelah header diterima, isi respons boleh mengalir tanpa batas waktu
    clearTimeout(timer);
  }
};

const buildBackupRequest = async (spare, backupOrigin, publicHost) => {
  const url = new URL(spare.url);
  const target = new URL(url.pathname + url.search, backupOrigin);

  const headers = new Headers(spare.headers);
  headers.set("x-forwarded-host", publicHost);

  const isRead = READ_METHODS.has(spare.method);
  return new Request(target, {
    method: spare.method,
    headers,
    body: isRead ? undefined : await spare.arrayBuffer(),
    redirect: "manual",
  });
};

// Vercel membuat alamat pengalihan dari host-nya sendiri (vercel.app). Browser
// harus tetap di domain publik, kalau tidak cookie login tidak ikut.
const rewriteLocation = (headers, backupOrigin, publicOrigin) => {
  const location = headers.get("location");
  if (!location) return;
  const parsed = new URL(location, backupOrigin);
  if (parsed.origin !== backupOrigin) return;
  headers.set("location", publicOrigin + parsed.pathname + parsed.search + parsed.hash);
};

const tagged = (response, servedBy, fix) => {
  const result = new Response(response.body, response);
  result.headers.set("x-served-by", servedBy);
  if (fix) fix(result.headers);
  return result;
};

// Ditampilkan kalau server sendiri DAN Vercel sama-sama tidak terjangkau.
// Halaman statis ini dirender langsung oleh Worker (bukan oleh Next.js), jadi
// tetap muncul walau kedua origin mati total. Ditulis ulang otomatis tiap 20
// detik supaya pengunjung tidak perlu menekan apa-apa begitu salah satu
// server hidup lagi.
const apologyPage = () => `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="20">
<title>Sedang gangguan — AsliSini</title>
<style>
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
    background:#fff8eb;color:#1f1d1b;font-family:system-ui,sans-serif;text-align:center;padding:24px}
  .card{max-width:420px}
  h1{font-size:28px;margin:0 0 12px}
  p{margin:0 0 8px;line-height:1.6}
  .muted{color:#6b6459;font-size:14px;margin-top:20px}
</style>
</head>
<body>
  <div class="card">
    <h1>Mohon maaf, situs sedang gangguan</h1>
    <p>Server kami sedang tidak bisa diakses. Tim sudah diberi tahu dan sedang menanganinya.</p>
    <p>Halaman ini akan memuat ulang sendiri. Silakan coba lagi beberapa menit lagi.</p>
    <p class="muted">AsliSini</p>
  </div>
</body>
</html>`;

const failover = {
  async fetch(request, env) {
    const backupOrigin = (env?.BACKUP_ORIGIN || DEFAULT_BACKUP_ORIGIN).replace(/\/+$/, "");
    const publicUrl = new URL(request.url);
    const isRead = READ_METHODS.has(request.method);

    // Salinan untuk percobaan kedua, karena isi permintaan hanya bisa dibaca sekali
    const spare = request.clone();

    let primary = null;
    try {
      primary = await fetchPrimary(request, isRead);
    } catch {
      primary = null;
    }

    if (primary && !shouldFallback(request.method, primary.status)) {
      return tagged(primary, "proxmox");
    }

    // Gagal tersambung. Untuk permintaan yang mengubah data, tidak bisa
    // dipastikan sudah diproses atau belum, jadi tidak diulang.
    if (!primary && !isRead) {
      return new Response("Server utama tidak terjangkau. Coba lagi sebentar.", {
        status: 502,
        headers: { "x-served-by": "failover-worker" },
      });
    }

    await primary?.body?.cancel();

    try {
      const backup = await fetch(
        await buildBackupRequest(spare, backupOrigin, publicUrl.host),
      );
      return tagged(backup, "vercel", (headers) =>
        rewriteLocation(headers, backupOrigin, publicUrl.origin),
      );
    } catch {
      return new Response(apologyPage(), {
        status: 503,
        headers: {
          "content-type": "text/html; charset=utf-8",
          "x-served-by": "failover-worker",
          "retry-after": "20",
        },
      });
    }
  },
};

export default failover;
