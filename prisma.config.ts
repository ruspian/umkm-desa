import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    // dijalankan oleh `npm run db:seed`
    seed: "tsx prisma/seed.ts",
  },
});
