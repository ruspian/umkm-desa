import { defineConfig } from "vitest/config";
import path from "node:path";

// Tes integrasi: memakai database Postgres sungguhan (DATABASE_URL) yang
// sudah dimigrasi. Dijalankan lewat `npm run test:integration`.
export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname) },
  },
  test: {
    include: ["tests/integration/**/*.itest.ts"],
    // file tes memakai database yang sama, jadi jangan jalan paralel
    fileParallelism: false,
    // next-auth mengimpor "next/server" tanpa ekstensi; biar vite yang mengurai
    server: { deps: { inline: [/next-auth/, /@auth\//] } },
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
});
