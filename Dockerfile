# Stage 1: Install dependencies & build aplikasi
FROM node:20-alpine AS builder
WORKDIR /app

# Aktifkan pnpm sesuai packageManager di package.json
RUN corepack enable && corepack prepare pnpm@12.18.0 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml* ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm run build

# Stage 2: Production runner ringan
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN corepack enable && corepack prepare pnpm@12.18.0 --activate

# Buat folder persisten untuk database SQLite
RUN mkdir -p /app/data

# Salin hasil build standalone Next.js
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Salin file Drizzle agar bisa otomatis push skema tabel saat container start
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/drizzle.config.* ./
COPY --from=builder /app/src ./src

EXPOSE 3000

# Jalankan migrasi/push skema Drizzle dulu, lalu nyalakan server Next.js
CMD ["sh", "-c", "npx drizzle-kit push --force && node server.js"]