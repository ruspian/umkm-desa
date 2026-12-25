import type { ReactNode } from "react";

type Props = {
  title: string;
  intro: ReactNode;
  meta?: string;
};

// Kepala halaman info: judul, pengantar, dan keterangan kecil (mis. tanggal pembaruan)
const InfoHeader = ({ title, intro, meta }: Props) => (
  <header className="border-b-[1.5px] border-ink pb-8">
    <h1 className="font-display text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
      {title}
    </h1>
    <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
      {intro}
    </p>
    {meta && (
      <p className="mt-4 text-sm font-semibold text-muted-foreground">{meta}</p>
    )}
  </header>
);

export default InfoHeader;
