import { ErrorHomeLink, ErrorScene } from "@/components/ErrorScene";
import BackButton from "@/components/BackButton";
import { getSiteSettings } from "@/lib/site-settings";

export default async function AccessDenied() {
  const { siteName } = await getSiteSettings();

  return (
    <ErrorScene
      code="403"
      title="Kamu belum punya akses ke sini"
      message="Halaman ini khusus untuk akun dengan peran tertentu. Masuk dengan akun yang sesuai, atau kembali ke beranda."
      siteName={siteName}
      actions={
        <>
          <ErrorHomeLink />
          <BackButton />
        </>
      }
    />
  );
}
