import type { PromoCardInput } from "@/lib/promo";

// Kartu promosi toko digambar langsung di canvas, jadi gambar yang tampil di
// layar sama persis dengan berkas PNG yang diunduh atau dibagikan.
//   story: 1080x1920, rasio status WhatsApp dan story
//   print: A5 (148x210 mm) pada 300 dpi, tanpa warna latar penuh supaya hemat tinta
export type PromoFormat = "story" | "print";

export const PROMO_SIZES: Record<PromoFormat, { width: number; height: number }> = {
  story: { width: 1080, height: 1920 },
  print: { width: 1748, height: 2480 },
};

const INK = "#1f1d1b";
const CREAM = "#fff8eb";
const BRAND = "#f28c28";
const BRAND_DARK = "#9c4a08";
const MUTED = "#6b6258";
const WHITE = "#ffffff";

// Semua ukuran di bawah ditulis untuk lebar 1080 lalu dikalikan skala `u`
const BASE_WIDTH = 1080;
const QUIET_ZONE = 4; // modul kosong di sekeliling QR, syarat agar mudah dipindai

type Fonts = { display: string; body: string };

type Layout = {
  ctx: CanvasRenderingContext2D;
  input: PromoCardInput;
  fonts: Fonts;
  images: { logo: HTMLImageElement | null; mark: HTMLImageElement | null };
  // lebar area isi kartu
  contentWidth: number;
  centerX: number;
  u: number;
};

const roundedRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
};

// Kotak bergaris tegas dengan bayangan datar bergeser, gaya cetak situs ini
const poppedBox = (
  ctx: CanvasRenderingContext2D,
  box: { x: number; y: number; w: number; h: number; r: number },
  style: { fill: string; border: number; shadow: number },
) => {
  const { x, y, w, h, r } = box;

  if (style.shadow > 0) {
    roundedRect(ctx, x + style.shadow, y + style.shadow, w, h, r);
    ctx.fillStyle = INK;
    ctx.fill();
  }

  roundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = style.fill;
  ctx.fill();
  ctx.lineWidth = style.border;
  ctx.strokeStyle = INK;
  ctx.stroke();
};

// Pecah teks jadi baris-baris yang muat. Baris terakhir dipotong dengan "…"
// kalau teks masih tersisa, dan kata yang lebih lebar dari kotak dipotong per huruf.
export const wrapLines = (
  measure: (text: string) => number,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] => {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  const pushCurrent = () => {
    if (current) lines.push(current);
    current = "";
  };

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;

    if (measure(candidate) <= maxWidth) {
      current = candidate;
      continue;
    }

    pushCurrent();
    current = word;

    // kata tunggal yang terlalu panjang: potong per huruf
    while (measure(current) > maxWidth && current.length > 1) {
      let cut = current.length - 1;
      while (cut > 1 && measure(current.slice(0, cut)) > maxWidth) cut -= 1;
      lines.push(current.slice(0, cut));
      current = current.slice(cut);
    }
  }
  pushCurrent();

  if (lines.length <= maxLines) return lines;

  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last.length > 1 && measure(`${last}…`) > maxWidth) last = last.slice(0, -1);
  kept[maxLines - 1] = `${last.trimEnd()}…`;
  return kept;
};

// Kecilkan huruf sampai satu baris muat, tidak lebih kecil dari 45% ukuran awal
const fitFontSize = (
  ctx: CanvasRenderingContext2D,
  text: string,
  fontOf: (size: number) => string,
  size: number,
  maxWidth: number,
) => {
  let current = size;
  const floor = size * 0.45;
  ctx.font = fontOf(current);
  while (ctx.measureText(text).width > maxWidth && current > floor) {
    current -= 1;
    ctx.font = fontOf(current);
  }
  return current;
};

type Block = { height: number; draw: (top: number) => void };

const textBlock = (
  layout: Layout,
  config: {
    lines: string[];
    font: string;
    lineHeight: number;
    color: string;
  },
): Block => {
  const { ctx, centerX } = layout;
  const height = config.lines.length * config.lineHeight;

  return {
    height,
    draw: (top) => {
      ctx.font = config.font;
      ctx.fillStyle = config.color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      config.lines.forEach((line, index) => {
        ctx.fillText(line, centerX, top + config.lineHeight * (index + 0.5));
      });
    },
  };
};

const headlineBlock = (layout: Layout): Block => {
  const { ctx, input, fonts, contentWidth, u } = layout;
  const fontOf = (size: number) => `800 ${size}px ${fonts.display}`;

  // judul memakai ukuran yang sama di kedua baris, dikecilkan sampai baris terpanjang muat
  const longest = input.headline.reduce((a, b) => (b.length > a.length ? b : a), "");
  const size = fitFontSize(ctx, longest, fontOf, 104 * u, contentWidth);

  return textBlock(layout, {
    lines: input.headline,
    font: fontOf(size),
    lineHeight: size * (108 / 104),
    color: INK,
  });
};

const logoBlock = (layout: Layout): Block | null => {
  const { ctx, centerX, images, u } = layout;
  const logo = images.logo;
  if (!logo || !logo.naturalWidth) return null;

  const size = 132 * u;

  return {
    height: size,
    draw: (top) => {
      const radius = size / 2;
      const cy = top + radius;

      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, cy, radius, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = WHITE;
      ctx.fillRect(centerX - radius, top, size, size);

      // isi lingkaran penuh (object-fit: cover)
      const scale = Math.max(size / logo.naturalWidth, size / logo.naturalHeight);
      const drawW = logo.naturalWidth * scale;
      const drawH = logo.naturalHeight * scale;
      ctx.drawImage(logo, centerX - drawW / 2, cy - drawH / 2, drawW, drawH);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(centerX, cy, radius, 0, Math.PI * 2);
      ctx.lineWidth = 6 * u;
      ctx.strokeStyle = INK;
      ctx.stroke();
    },
  };
};

const titleBlock = (layout: Layout): Block | null => {
  const { ctx, input, fonts, contentWidth, u } = layout;
  if (!input.title.trim()) return null;

  const font = `800 ${68 * u}px ${fonts.display}`;
  ctx.font = font;
  const lines = wrapLines((t) => ctx.measureText(t).width, input.title, contentWidth, 2);

  return textBlock(layout, { lines, font, lineHeight: 76 * u, color: BRAND_DARK });
};

const qrBlock = (layout: Layout): Block => {
  const { ctx, centerX, input, contentWidth, u } = layout;
  const { size, rows } = input.qr;
  const total = size + QUIET_ZONE * 2;
  // ukuran modul dibulatkan ke piksel utuh supaya tepi kotak tajam dan mudah dipindai
  const cell = Math.max(1, Math.floor((Math.min(620 * u, contentWidth)) / total));
  const box = cell * total;

  return {
    height: box,
    draw: (top) => {
      // posisi dibulatkan ke piksel utuh, kalau tidak muncul garis tipis di antara modul
      const left = Math.round(centerX - box / 2);
      const y = Math.round(top);

      poppedBox(
        ctx,
        { x: left, y, w: box, h: box, r: 40 * u },
        { fill: WHITE, border: 8 * u, shadow: 14 * u },
      );

      ctx.fillStyle = INK;
      rows.forEach((row, r) => {
        for (let c = 0; c < size; c += 1) {
          if (row[c] === "1") {
            ctx.fillRect(
              left + (c + QUIET_ZONE) * cell,
              y + (r + QUIET_ZONE) * cell,
              cell,
              cell,
            );
          }
        }
      });
    },
  };
};

const stepsBlock = (layout: Layout): Block => {
  const { ctx, fonts, contentWidth, u } = layout;
  const text = layout.input.steps;
  const fontOf = (size: number) => `600 ${size}px ${fonts.body}`;
  const size = fitFontSize(ctx, text, fontOf, 38 * u, contentWidth);

  return textBlock(layout, {
    lines: [text],
    font: fontOf(size),
    lineHeight: 48 * u,
    color: MUTED,
  });
};

const urlPillBlock = (layout: Layout): Block => {
  const { ctx, centerX, input, fonts, contentWidth, u } = layout;
  const padding = 48 * u;
  const fontOf = (size: number) => `800 ${size}px ${fonts.body}`;
  const size = fitFontSize(ctx, input.shortUrl, fontOf, 46 * u, contentWidth - padding * 2);
  const font = fontOf(size);
  ctx.font = font;
  const width = Math.min(contentWidth, ctx.measureText(input.shortUrl).width + padding * 2);
  const height = 104 * u;

  return {
    height,
    draw: (top) => {
      poppedBox(
        ctx,
        { x: centerX - width / 2, y: top, w: width, h: height, r: height / 2 },
        { fill: BRAND, border: 6 * u, shadow: 8 * u },
      );
      ctx.font = font;
      ctx.fillStyle = INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(input.shortUrl, centerX, top + height / 2 + u);
    },
  };
};

const footerBlock = (layout: Layout): Block => {
  const { ctx, centerX, input, fonts, images, contentWidth, u } = layout;
  const markSize = images.mark ? 60 * u : 0;
  const gap = images.mark ? 16 * u : 0;
  const font = `800 ${44 * u}px ${fonts.display}`;
  ctx.font = font;
  const label = wrapLines((t) => ctx.measureText(t).width, input.siteName, contentWidth - markSize - gap, 1)[0] ?? "";
  const labelWidth = ctx.measureText(label).width;
  const height = 60 * u;

  return {
    height,
    draw: (top) => {
      const left = centerX - (markSize + gap + labelWidth) / 2;

      if (images.mark) ctx.drawImage(images.mark, left, top, markSize, markSize);

      ctx.font = font;
      ctx.fillStyle = INK;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(label, left + markSize + gap, top + height / 2);
    },
  };
};

// Susunan dari atas ke bawah beserta jarak di bawah tiap blok (dalam satuan lebar 1080)
const buildBlocks = (layout: Layout): { block: Block; gapAfter: number }[] => {
  const { u } = layout;
  const logo = logoBlock(layout);
  const title = titleBlock(layout);

  return [
    { block: headlineBlock(layout), gapAfter: 44 * u },
    ...(logo ? [{ block: logo, gapAfter: 20 * u }] : []),
    ...(title ? [{ block: title, gapAfter: 52 * u }] : []),
    { block: qrBlock(layout), gapAfter: 62 * u },
    { block: stepsBlock(layout), gapAfter: 34 * u },
    { block: urlPillBlock(layout), gapAfter: 70 * u },
    { block: footerBlock(layout), gapAfter: 0 },
  ];
};

const stackHeight = (items: { block: Block; gapAfter: number }[]) =>
  items.reduce((sum, { block, gapAfter }) => sum + block.height + gapAfter, 0);

type FrameSpec = {
  inset: { x: number; y: number };
  padding: number;
  shadow: number;
  background: string;
};

const FRAMES: Record<PromoFormat, FrameSpec> = {
  // status WhatsApp: latar oranye penuh, kartu krem di tengah
  story: { inset: { x: 48, y: 84 }, padding: 64, shadow: 18, background: BRAND },
  // cetak: kertas putih, kartu krem hanya berbingkai garis
  print: { inset: { x: 48, y: 48 }, padding: 64, shadow: 0, background: WHITE },
};

const drawCardFrame = (
  ctx: CanvasRenderingContext2D,
  format: PromoFormat,
  size: { width: number; height: number },
  u: number,
) => {
  const frame = FRAMES[format];
  const x = frame.inset.x * u;
  const y = frame.inset.y * u;
  const w = size.width - x * 2 - frame.shadow * u;
  const h = size.height - y * 2 - frame.shadow * u;

  ctx.fillStyle = frame.background;
  ctx.fillRect(0, 0, size.width, size.height);

  poppedBox(
    ctx,
    { x, y, w, h, r: 56 * u },
    { fill: CREAM, border: 8 * u, shadow: frame.shadow * u },
  );

  return { x, y, w, h };
};

const readFonts = (): Fonts => {
  const styles = getComputedStyle(document.body);
  const pick = (variable: string) => styles.getPropertyValue(variable).trim();

  return {
    display: pick("--font-bricolage") || "sans-serif",
    body: pick("--font-jakarta") || "sans-serif",
  };
};

// Pastikan huruf situs sudah terunduh sebelum digambar. Kalau belum, canvas
// diam-diam memakai huruf cadangan dan hasilnya beda dari tampilan situs.
const loadFonts = async (fonts: Fonts) => {
  try {
    await Promise.all([
      document.fonts.load(`800 64px ${fonts.display}`),
      document.fonts.load(`800 40px ${fonts.body}`),
      document.fonts.load(`600 36px ${fonts.body}`),
    ]);
  } catch {
    // lanjut dengan huruf yang tersedia
  }
};

const loadImage = (src: string, crossOrigin: boolean) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    if (crossOrigin) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

export const renderPromoCard = async (
  format: PromoFormat,
  input: PromoCardInput,
): Promise<Blob> => {
  const size = PROMO_SIZES[format];
  const fonts = readFonts();

  const [, logo, mark] = await Promise.all([
    loadFonts(fonts),
    // logo toko ada di Cloudinary; tanpa izin CORS canvas jadi tidak bisa diekspor
    input.logoUrl ? loadImage(input.logoUrl, true) : Promise.resolve(null),
    loadImage(input.markUrl, false),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak tersedia di browser ini.");

  // `scale` mengikuti lebar kanvas dan menentukan bingkai kartu. `u` hanya untuk
  // isi kartu, dan dikecilkan kalau kanvasnya lebih pendek dari rasio story.
  const scale = size.width / BASE_WIDTH;
  const frame = FRAMES[format];

  const layoutAt = (u: number): Layout => ({
    ctx,
    input,
    fonts,
    images: { logo, mark },
    contentWidth: (BASE_WIDTH - (frame.inset.x + frame.padding) * 2 - frame.shadow) * scale,
    centerX: (size.width - frame.shadow * scale) / 2,
    u,
  });

  const room = size.height - (frame.inset.y * 2 + frame.shadow + frame.padding * 2) * scale;
  const contentHeight = (items: ReturnType<typeof buildBlocks>) =>
    stackHeight(items) - (items[items.length - 1]?.gapAfter ?? 0);

  let u = scale;
  const needed = contentHeight(buildBlocks(layoutAt(u)));
  if (needed > room) u = (u * room) / needed;

  const items = buildBlocks(layoutAt(u));
  const card = drawCardFrame(ctx, format, size, scale);

  let top = card.y + (card.h - contentHeight(items)) / 2;
  for (const { block, gapAfter } of items) {
    block.draw(top);
    top += block.height + gapAfter;
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Gagal membuat gambar."))),
      "image/png",
    );
  });
};
