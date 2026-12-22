import Link from "next/link";
import { ErrorHomeLink, ErrorScene } from "@/components/ErrorScene";
import { getSiteSettings } from "@/lib/site-settings";

export default async function NotFound() {
  const { siteName } = await getSiteSettings();

  return (
    <ErrorScene
      code="404"
      title="Halamannya tidak ketemu"
      message="Alamatnya mungkin salah ketik, atau halaman ini sudah dipindahkan atau dihapus."
      siteName={siteName}
      actions={
        <>
          <ErrorHomeLink />
          <Link
            href="/produk"
            className="pop-btn inline-flex items-center rounded-full bg-card px-6 py-3 font-bold text-foreground"
          >
            Lihat produk
          </Link>
        </>
      }
    />
  );
}
