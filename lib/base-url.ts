const isValidUrl = (value: string) => {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
};

// Alamat dasar situs untuk link absolut (sitemap, robots, pratinjau saat dibagikan).
// Urutan: AUTH_URL yang diisi pemilik instance, lalu domain produksi Vercel, lalu lokal.
// Nilai yang bukan URL valid dilewati supaya satu salah ketik tidak merusak seluruh situs.
export const getBaseUrl = () => {
  const explicit = process.env.AUTH_URL?.trim().replace(/\/+$/, "");
  if (explicit && isValidUrl(explicit)) return explicit;

  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercelHost && isValidUrl(`https://${vercelHost}`)) {
    return `https://${vercelHost}`;
  }

  return "http://localhost:3000";
};
