import type { Metadata } from "next";
import { AuthLink, AuthShell } from "@/components/auth/AuthShell";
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
    <AuthShell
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
          <AuthLink href="/lupa-password">Minta link baru</AuthLink>
        </div>
      )}
    </AuthShell>
  );
};

export default ResetPasswordPage;
