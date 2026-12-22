import Link from "next/link";
import type { Metadata } from "next";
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
    <main className="min-h-screen flex items-center justify-center px-4 py-16 bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 flex flex-col gap-6">
        <h1 data-reveal className="font-display text-2xl font-bold text-center text-gray-900">
          Buat Password Baru
        </h1>

        {usable && token ? (
          <ResetPasswordForm token={token} />
        ) : (
          <div className="text-center space-y-4">
            <p className="text-gray-500">
              Link reset tidak valid atau sudah kedaluwarsa. Minta admin untuk
              membuatkan link yang baru.
            </p>
            <Link
              href="/lupa-password"
              className="inline-block text-brand-500 font-bold hover:underline"
            >
              Minta link baru
            </Link>
          </div>
        )}
      </div>
    </main>
  );
};

export default ResetPasswordPage;
