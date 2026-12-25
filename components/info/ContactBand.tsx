import Link from "next/link";
import { buildWaLink } from "@/lib/wa";

type Props = {
  title: string;
  text: string;
  siteName: string;
  adminWa?: string | null;
  primary?: { href: string; label: string };
};

// Penutup halaman info: ajakan bertindak dan tombol tanya admin lewat WhatsApp
const ContactBand = ({ title, text, siteName, adminWa, primary }: Props) => {
  if (!primary && !adminWa) return null;

  return (
    <aside className="mt-16 flex flex-col gap-6 rounded-3xl border-[1.5px] border-ink bg-brand-100 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
      <div className="max-w-md">
        <h2 className="font-display text-2xl font-extrabold tracking-tight">
          {title}
        </h2>
        <p className="mt-2 leading-relaxed text-foreground/80">{text}</p>
      </div>
      <div className="flex flex-col gap-3 sm:shrink-0">
        {primary && (
          <Link
            href={primary.href}
            className="pop-btn rounded-full bg-brand-500 px-6 py-3 text-center font-bold text-ink-fixed"
          >
            {primary.label}
          </Link>
        )}
        {adminWa && (
          <a
            href={buildWaLink(
              adminWa,
              `Halo admin ${siteName}, saya ingin bertanya.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="pop-btn rounded-full bg-card px-6 py-3 text-center font-bold"
          >
            Tanya admin
          </a>
        )}
      </div>
    </aside>
  );
};

export default ContactBand;
