// Alamat IP pengunjung untuk pembatas laju.
//
// X-Forwarded-For tidak bisa dipercaya apa adanya: Cloudflare hanya menambahkan
// IP asli di belakang isi yang dikirim pengunjung, jadi entri pertamanya bisa
// dipalsukan. Di server sendiri, isi TRUSTED_IP_HEADER=cf-connecting-ip (sudah
// diatur di docker-compose.yml), header yang selalu ditulis ulang Cloudflare.
// Di Vercel variabel ini dikosongkan, karena Vercel menulis ulang
// X-Forwarded-For dengan IP asli.

export const pickClientIp = (
  read: (name: string) => string | null,
  trustedHeader?: string,
) => {
  const trusted = trustedHeader?.trim().toLowerCase();

  if (trusted) {
    // header tepercaya tidak ada: permintaan tidak lewat Cloudflare, jangan
    // jatuh ke header yang bisa dipalsukan
    return read(trusted)?.split(",")[0]?.trim() || "unknown";
  }

  return read("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
};
