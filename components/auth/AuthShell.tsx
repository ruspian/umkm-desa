import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLockup } from "@/components/brand/BrandLockup";

type AuthShellProps = {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
};

// Kerangka halaman masuk, daftar dan reset password: satu gaya untuk semuanya
export const AuthShell = ({
  title,
  description,
  children,
  footer,
}: AuthShellProps) => (
  <main className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-12">
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10 opacity-[0.07]"
      style={{
        backgroundImage: "radial-gradient(var(--ink) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      }}
    />

    <Link
      href="/"
      className="mb-6 rounded-full outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
      aria-label="Ke beranda"
    >
      <BrandLockup markSize={34} />
    </Link>

    <section
      data-reveal="pop"
      className="pop-card w-full max-w-md rounded-3xl bg-card p-6 sm:p-8"
    >
      <h1 className="font-display text-3xl font-extrabold text-balance">
        {title}
      </h1>
      {description && (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      <div className="mt-6">{children}</div>
    </section>

    {footer && (
      <div className="mt-6 text-center text-sm text-muted-foreground">
        {footer}
      </div>
    )}

    <Link
      href="/"
      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft size={14} /> Kembali ke beranda
    </Link>
  </main>
);

export const AuthError = ({ message }: { message: string }) => (
  <p
    role="alert"
    className="rounded-xl border-[1.5px] border-cabai-500 bg-cabai-100 px-3 py-2 text-sm font-semibold text-cabai-600"
  >
    {message}
  </p>
);

export const AuthLink = ({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) => (
  <Link
    href={href}
    className="font-bold text-foreground underline decoration-brand-500 decoration-2 underline-offset-4 hover:text-brand-700"
  >
    {children}
  </Link>
);
