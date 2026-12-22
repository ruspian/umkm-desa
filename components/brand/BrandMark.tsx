import Image from "next/image";

// Lambang situs: toko kecil beratap dengan tunas daun, gambar garis arang
// bergaya vektor datar. Berkas asli ada di public/brand.
export const BrandMark = ({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) => (
  <Image
    src="/brand/asli-sini-logo-256.png"
    alt="Logo"
    width={size}
    height={size}
    priority
    className={className}
  />
);
