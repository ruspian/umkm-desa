import type { SVGProps } from "react";

// Lambang situs: pin lokasi kuning dengan daun di tengahnya, di dalam lencana hijau.
// "Asli" (daun, tumbuh dari tanah) dan "Sini" (pin lokasi) dalam satu bentuk.
// Warna bisa diganti lewat prop; bawaannya palet merek.
export const BrandMark = ({
  size = 40,
  badge = "#1d553b",
  pin = "#f2b01e",
  ...props
}: { size?: number; badge?: string; pin?: string } & Omit<
  SVGProps<SVGSVGElement>,
  "width" | "height"
>) => (
  <svg
    viewBox="0 0 48 48"
    width={size}
    height={size}
    role="img"
    aria-label="Logo"
    {...props}
  >
    <rect width="48" height="48" rx="13" fill={badge} />
    <path
      d="M24 42.5C24 42.5 10.5 30.6 10.5 21.2a13.5 13.5 0 0 1 27 0c0 9.4-13.5 21.3-13.5 21.3Z"
      fill={pin}
    />
    <g transform="rotate(28 24 21.5)">
      <path
        d="M24 29.5C16.6 26.2 17.2 17.6 24 13.2c6.8 4.4 7.4 13 0 16.3Z"
        fill={badge}
      />
      <path
        d="M24 28V16"
        stroke={pin}
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  </svg>
);
