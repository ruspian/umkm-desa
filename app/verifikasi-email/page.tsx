import type { Metadata } from "next";
import { FormFrame, FormLink } from "@/components/halaman-form/FormFrame";
import VerifyEmailForm from "@/components/auth/VerifyEmailForm";
import { isVerifyTokenUsable } from "@/lib/action";

export const metadata: Metadata = {
  title: "Verifikasi email",
  robots: { index: false },
};

const VerifikasiEmailPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) => {
  const { token } = await searchParams;
  const usable = token ? await isVerifyTokenUsable(token) : false;

  return (
    <FormFrame
      title="Verifikasi email"
      description={
        usable ? "Satu langkah lagi untuk mengaktifkan emailmu." : undefined
      }
    >
      {usable && token ? (
        <VerifyEmailForm token={token} />
      ) : (
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Link verifikasi tidak valid atau sudah kedaluwarsa. Masuk ke akunmu
            lalu kirim ulang email verifikasi dari banner di bagian atas.
          </p>
          <FormLink href="/login">Masuk</FormLink>
        </div>
      )}
    </FormFrame>
  );
};

export default VerifikasiEmailPage;
