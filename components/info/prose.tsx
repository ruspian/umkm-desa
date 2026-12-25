import type { ReactNode } from "react";

// Elemen teks panjang untuk halaman info. Dipisah supaya tampilannya seragam.

export const P = ({ children }: { children: ReactNode }) => (
  <p className="mt-3 leading-relaxed text-foreground/85 first:mt-0">
    {children}
  </p>
);

export const Ul = ({ children }: { children: ReactNode }) => (
  <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-foreground/85 marker:text-brand-500 first:mt-0">
    {children}
  </ul>
);

export const A = ({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) => (
  <a
    href={href}
    className="font-semibold text-foreground underline decoration-brand-500 decoration-2 underline-offset-4 hover:decoration-4"
  >
    {children}
  </a>
);
