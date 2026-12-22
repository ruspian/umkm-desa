// Pita kategori yang berjalan pelan. Hiasan saja, jadi disembunyikan dari
// pembaca layar; pengguna yang mematikan animasi melihat pita diam.
const LABELS = [
  "Makanan tradisional",
  "Kopi dan minuman",
  "Kerajinan tangan",
  "Hasil kebun",
  "Oleh-oleh",
];

const Row = () => (
  <ul className="flex shrink-0 items-center">
    {LABELS.map((label) => (
      <li key={label} className="flex items-center">
        <span className="px-6 font-display text-lg font-bold whitespace-nowrap text-ink-fixed sm:text-xl">
          {label}
        </span>
        <span className="size-2 rounded-full bg-ink-fixed" />
      </li>
    ))}
  </ul>
);

export const CategoryMarquee = () => (
  <div
    aria-hidden="true"
    className="overflow-hidden border-b-[1.5px] border-ink bg-brand-500 py-3"
  >
    <div className="marquee-track flex w-max animate-marquee hover:[animation-play-state:paused]">
      <Row />
      <Row />
      <Row />
      <Row />
    </div>
  </div>
);
