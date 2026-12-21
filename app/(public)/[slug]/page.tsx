// Alamat toko yang rapi: /nama-toko. Halaman bawaan (login, admin, faq, dst)
// tetap menang karena rute statis diprioritaskan, dan slug toko tidak boleh
// sama dengan nama halaman tersebut (lihat lib/toko-slug.ts).
export { default, generateMetadata } from "../seller/[slug]/page";
