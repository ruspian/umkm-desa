# Image untuk menjalankan web di server sendiri (mis. VM Docker di Proxmox).
# Di Vercel file ini tidak dipakai.

# ---- dependensi ----
FROM node:22-bookworm-slim AS deps
WORKDIR /app
# Prisma butuh openssl; `npm ci` menjalankan `prisma generate` (postinstall)
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN npm ci

# ---- build ----
FROM deps AS builder
WORKDIR /app
COPY . .
# NEXT_PUBLIC_* ditanam ke JavaScript saat build, jadi harus tersedia di sini.
ARG NEXT_PUBLIC_SITE_NAME
ARG NEXT_PUBLIC_ADMIN_WA
ARG NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
ARG NEXT_PUBLIC_CLOUDINARY_API_KEY
ENV NEXT_PUBLIC_SITE_NAME=$NEXT_PUBLIC_SITE_NAME \
    NEXT_PUBLIC_ADMIN_WA=$NEXT_PUBLIC_ADMIN_WA \
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=$NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME \
    NEXT_PUBLIC_CLOUDINARY_API_KEY=$NEXT_PUBLIC_CLOUDINARY_API_KEY \
    DOCKER_BUILD=1 \
    NEXT_TELEMETRY_DISABLED=1
# Memanggil `next build` langsung (bukan `npm run build`) karena migrasi
# dijalankan terpisah oleh layanan `migrate` di docker-compose.
RUN npx next build

# ---- migrasi database (dipakai layanan `migrate`) ----
FROM builder AS migrate
ENV MIGRATE_ON_BUILD=1
CMD ["node", "scripts/migrate.mjs"]

# ---- runtime ----
FROM node:22-bookworm-slim AS runner
WORKDIR /app
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
RUN groupadd --system --gid 1001 app && useradd --system --uid 1001 --gid app app
COPY --from=builder --chown=app:app /app/public ./public
COPY --from=builder --chown=app:app /app/.next/standalone ./
COPY --from=builder --chown=app:app /app/.next/static ./.next/static
USER app
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.status<500?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
