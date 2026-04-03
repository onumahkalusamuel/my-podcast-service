# ---- Build Stage ----
FROM node:20-bullseye-slim AS builder

RUN apt-get update && \
    apt-get install -y --no-install-recommends python3 build-essential && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma/
RUN npx prisma generate

COPY . .
RUN npm run build

# ---- Production Stage ----
FROM node:20-bullseye-slim AS production

# ffmpeg-static bundles its own binary, but fluent-ffmpeg also needs
# the system ffmpeg as a fallback probe tool for codec detection
RUN apt-get update && \
    apt-get install -y --no-install-recommends ffmpeg && \
    rm -rf /var/lib/apt/lists/*

RUN useradd --system --create-home appuser

WORKDIR /usr/src/app

COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/prisma ./prisma

# Entrypoint script handles migrations before starting
COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

# 🔑 FIX: give ownership to appuser
RUN chown -R appuser:appuser /usr/src/app

ENV NODE_ENV=production

USER appuser

EXPOSE 8000

ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["server"]