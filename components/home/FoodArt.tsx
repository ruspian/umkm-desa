import type { ReactNode } from "react";

// Ilustrasi makanan khas Indonesia buatan sendiri (SVG), dipakai di hero
// selama belum ada cukup foto produk asli dari penjual. Semua berukuran
// 200x200, warna dari palet merek.

const LEAF = "#4f9a5f";
const LEAF_LIGHT = "#86c48f";
const LEAF_DARK = "#2c6b3a";
const KUNYIT = "#f7b733";
const KUNYIT_DARK = "#e08a1a";
const CABAI = "#d93a2b";
const PAPER = "#f8f2e4";
const BROWN = "#7a4a28";
const INK = "#1f1d1b";

const Tumpeng = () => (
  <>
    <ellipse cx="100" cy="162" rx="86" ry="20" fill={LEAF} />
    <ellipse cx="100" cy="159" rx="72" ry="14" fill={LEAF_LIGHT} />
    <path d="M100 36 L148 152 Q100 170 52 152 Z" fill={KUNYIT} />
    <path stroke="none" d="M100 36 L148 152 Q130 160 116 163 Z" fill={KUNYIT_DARK} opacity="0.55" />
    {[
      [92, 80],
      [106, 96],
      [86, 118],
      [112, 124],
      [98, 140],
      [124, 142],
      [74, 140],
    ].map(([x, y], i) => (
      <ellipse
        key={i}
        cx={x}
        cy={y}
        rx="3.2"
        ry="1.8"
        fill="#fbe39a"
        stroke="none"
        transform={`rotate(${i * 37} ${x} ${y})`}
      />
    ))}
    <path
      d="M100 36 q-3 -12 6 -20 q-1 10 6 14 q-6 8 -12 6 Z"
      fill={CABAI}
    />
    <ellipse cx="46" cy="158" rx="15" ry="9" fill="#fff" />
    <ellipse cx="46" cy="158" rx="7" ry="4.5" fill={KUNYIT} />
    <ellipse cx="154" cy="158" rx="15" ry="9" fill="#fff" />
    <ellipse cx="154" cy="158" rx="7" ry="4.5" fill={KUNYIT} />
    <path d="M70 168 q8 -16 22 -6 q-8 12 -22 6 Z" fill={LEAF_DARK} />
    <path d="M130 168 q-8 -16 -22 -6 q8 12 22 6 Z" fill={LEAF_DARK} />
  </>
);

const Sambal = () => (
  <>
    <ellipse stroke="none" cx="100" cy="170" rx="70" ry="9" fill="#000" opacity="0.1" />
    <path d="M30 108 Q34 164 100 170 Q166 164 170 108 Z" fill="#a39d90" />
    <path stroke="none" d="M30 108 Q34 140 60 156 Q40 140 40 108 Z" fill="#8a8478" opacity="0.6" />
    <ellipse cx="100" cy="108" rx="72" ry="23" fill="#c9c3b5" />
    <ellipse cx="100" cy="109" rx="60" ry="16" fill={CABAI} />
    {[
      [78, 106],
      [96, 112],
      [118, 106],
      [108, 116],
      [86, 114],
      [128, 112],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="2.2" fill="#ef6a4a" stroke="none" />
    ))}
    <g transform="rotate(-32 140 70)">
      <rect x="128" y="22" width="22" height="92" rx="11" fill={BROWN} />
      <rect stroke="none" x="128" y="22" width="9" height="92" rx="4.5" fill="#8a5632" opacity="0.7" />
    </g>
    <path d="M18 138 q-8 -34 14 -52 q-2 24 8 40 q-10 18 -22 12 Z" fill={CABAI} />
    <path d="M32 86 q4 -8 10 -8" stroke={LEAF} strokeWidth="4" strokeLinecap="round" fill="none" />
    <circle cx="166" cy="148" r="17" fill="#e8483a" />
    <path d="M166 131 l-7 6 l7 -2 l7 2 Z" fill={LEAF} />
  </>
);

const Kopi = () => (
  <>
    <ellipse stroke="none" cx="100" cy="158" rx="76" ry="15" fill="#000" opacity="0.1" />
    <ellipse cx="100" cy="150" rx="72" ry="14" fill={PAPER} />
    <ellipse cx="100" cy="148" rx="52" ry="9" fill="#e9dfc7" />
    <path
      d="M150 96 q30 -4 28 22 q-2 22 -30 18"
      stroke={PAPER}
      strokeWidth="9"
      fill="none"
      strokeLinecap="round"
    />
    <path d="M52 88 H148 V112 Q148 150 100 150 Q52 150 52 112 Z" fill="#fff" />
    <path stroke="none" d="M52 88 H72 V120 Q72 144 88 148 Q52 146 52 112 Z" fill="#e9dfc7" opacity="0.7" />
    <ellipse cx="100" cy="88" rx="48" ry="11" fill="#fff" />
    <ellipse cx="100" cy="89" rx="42" ry="8" fill={BROWN} />
    <ellipse stroke="none" cx="88" cy="87" rx="12" ry="3" fill="#9a6538" opacity="0.8" />
    <rect x="52" y="112" width="96" height="6" fill={KUNYIT} />
    {[0, 1, 2].map((i) => (
      <path
        key={i}
        d={`M${82 + i * 18} 70 q-8 -10 0 -20 q8 -10 0 -20`}
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
        opacity="0.65"
      />
    ))}
  </>
);

const Keripik = () => (
  <>
    <ellipse stroke="none" cx="100" cy="172" rx="62" ry="8" fill="#000" opacity="0.1" />
    <path d="M52 92 L148 92 L140 170 Q100 178 60 170 Z" fill="#c8a06a" />
    <path stroke="none" d="M52 92 L70 92 L66 172 L60 170 Z" fill="#b08550" opacity="0.7" />
    <rect x="50" y="86" width="100" height="10" rx="3" fill="#b08550" />
    <path d="M56 118 H144 L141 150 H59 Z" fill={LEAF_DARK} />
    <path d="M100 124 q-10 6 -2 14 q10 4 14 -6 q-4 -8 -12 -8 Z" fill={KUNYIT} />
    <rect stroke="none" x="64" y="141" width="72" height="4" rx="2" fill="#fff" opacity="0.7" />
    {[
      [64, 76, 22],
      [92, 66, 25],
      [122, 74, 22],
      [78, 54, 20],
      [108, 48, 22],
      [136, 58, 18],
    ].map(([x, y, r], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r={r} fill={i % 2 ? KUNYIT : "#f7c64a"} />
        <circle
          cx={x}
          cy={y}
          r={r * 0.62}
          fill="none"
          stroke={KUNYIT_DARK}
          strokeWidth="1.6"
          opacity="0.55"
        />
      </g>
    ))}
  </>
);

const Tempe = () => (
  <>
    <ellipse stroke="none" cx="100" cy="166" rx="80" ry="10" fill="#000" opacity="0.1" />
    <rect x="22" y="70" width="118" height="84" rx="14" fill={LEAF} />
    <rect x="22" y="70" width="118" height="26" rx="14" fill={LEAF_LIGHT} />
    <path d="M60 70 V154 M96 70 V154" stroke={LEAF_DARK} strokeWidth="2" opacity="0.5" />
    <rect x="74" y="104" width="14" height="52" rx="3" fill={KUNYIT} />
    <rect x="68" y="98" width="26" height="8" rx="4" fill={KUNYIT_DARK} />
    <g transform="rotate(-8 150 120)">
      <rect x="126" y="78" width="54" height="64" rx="8" fill="#f0e2b6" />
      <rect x="126" y="78" width="54" height="64" rx="8" fill="none" stroke="#c9b27a" strokeWidth="2" />
      {Array.from({ length: 18 }).map((_, i) => (
        <circle
          key={i}
          cx={134 + (i % 4) * 13}
          cy={88 + Math.floor(i / 4) * 12}
          r="2.6"
          fill="#fffaf0"
          stroke="none"
        />
      ))}
    </g>
  </>
);

const Jamu = () => (
  <>
    <ellipse stroke="none" cx="100" cy="172" rx="58" ry="8" fill="#000" opacity="0.1" />
    <rect x="86" y="22" width="28" height="22" rx="5" fill={BROWN} />
    <path d="M90 44 H110 V62 Q132 72 132 98 V160 Q132 172 120 172 H80 Q68 172 68 160 V98 Q68 72 90 62 Z" fill="#fff" opacity="0.92" />
    <path d="M70 108 H130 V160 Q130 170 120 170 H80 Q70 170 70 160 Z" fill={KUNYIT} />
    <path d="M70 108 H130" stroke={KUNYIT_DARK} strokeWidth="3" />
    <path stroke="none" d="M74 108 H92 V168 H80 Q72 168 72 160 Z" fill="#fff" opacity="0.28" />
    <rect x="76" y="120" width="48" height="34" rx="6" fill={PAPER} />
    <path d="M100 148 q-14 -4 -10 -18 q14 -2 20 8 q-2 10 -10 10 Z" fill={LEAF} />
    <path d="M100 148 V134" stroke={PAPER} strokeWidth="1.5" strokeLinecap="round" />
    <g transform="rotate(-24 36 142)">
      <rect x="14" y="132" width="44" height="18" rx="9" fill="#e08a1a" />
      <rect x="22" y="136" width="10" height="4" rx="2" fill="#f4b04a" />
    </g>
    <path d="M150 168 q22 -4 30 -30 q-22 -2 -30 30 Z" fill={LEAF_DARK} />
  </>
);

export type FoodArtKey =
  | "tumpeng"
  | "sambal"
  | "kopi"
  | "keripik"
  | "tempe"
  | "jamu";

const ART: Record<FoodArtKey, () => ReactNode> = {
  tumpeng: Tumpeng,
  sambal: Sambal,
  kopi: Kopi,
  keripik: Keripik,
  tempe: Tempe,
  jamu: Jamu,
};

export const FoodArt = ({
  name,
  className,
}: {
  name: FoodArtKey;
  className?: string;
}) => {
  const Art = ART[name];

  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <g
        stroke={INK}
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <Art />
      </g>
    </svg>
  );
};
