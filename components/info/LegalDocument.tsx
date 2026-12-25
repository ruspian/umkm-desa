import type { ReactNode } from "react";

export type Clause = {
  id: string;
  title: string;
  body: ReactNode;
};

const TocList = ({ clauses }: { clauses: Clause[] }) => (
  <ol className="space-y-0.5 text-sm font-semibold">
    {clauses.map((clause, index) => (
      <li key={clause.id}>
        <a
          href={`#${clause.id}`}
          className="flex gap-2 rounded-lg px-2 py-1.5 text-muted-foreground transition-colors hover:bg-brand-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ink"
        >
          <span className="w-5 shrink-0 text-right tabular-nums">
            {index + 1}.
          </span>
          {clause.title}
        </a>
      </li>
    ))}
  </ol>
);

// Dokumen berpasal: daftar isi di samping (desktop) atau di atas (HP), lalu
// pasal bernomor. Nomornya penting karena dipakai untuk merujuk pasal.
const LegalDocument = ({ clauses }: { clauses: Clause[] }) => (
  <div className="mt-10 grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-14">
    <nav aria-label="Daftar isi" className="lg:sticky lg:top-24 lg:self-start">
      <details className="rounded-2xl border-[1.5px] border-ink bg-card lg:hidden">
        <summary className="cursor-pointer list-none px-4 py-3 font-bold [&::-webkit-details-marker]:hidden">
          Daftar isi
        </summary>
        <div className="border-t border-ink/15 px-2 py-2">
          <TocList clauses={clauses} />
        </div>
      </details>
      <div className="hidden lg:block">
        <p className="mb-2 px-2 font-display text-sm font-extrabold">
          Daftar isi
        </p>
        <TocList clauses={clauses} />
      </div>
    </nav>

    <div className="max-w-2xl">
      {clauses.map((clause, index) => (
        <section
          key={clause.id}
          id={clause.id}
          className="scroll-mt-24 border-t border-ink/15 py-8 first:border-t-0 first:pt-0"
        >
          <h2 className="font-display text-2xl font-extrabold tracking-tight">
            {index + 1}. {clause.title}
          </h2>
          <div className="mt-4">{clause.body}</div>
        </section>
      ))}
    </div>
  </div>
);

export default LegalDocument;
