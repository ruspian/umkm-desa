import type { Metadata } from "next";
import { FormLink, FormFrame } from "@/components/halaman-form/FormFrame";
import ResetPasswordForm from "@/components/ResetPasswordForm";
import { isResetTokenUsable } from "@/lib/action";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: { index: false },
};

const ResetPasswordPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) => {
  const { token } = await searchParams;
  const usable = token ? await isResetTokenUsable(token) : false;

  return (
    <FormFrame
      title="Buat password baru"
      description={
        usable
          ? "Pilih password baru untuk akunmu."
          : undefined
      }
    >
      {usable && token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Link reset tidak valid atau sudah kedaluwarsa. Minta admin untuk
            membuatkan link yang baru.
          </p>
          <FormLink href="/lupa-password">Minta link baru</FormLink>
        </div>
      )}
    </FormFrame>
  );
};

export default ResetPasswordPage;
