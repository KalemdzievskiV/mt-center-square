# syntax=docker/dockerfile:1

# Debian rather than Alpine: sharp and the Prisma schema engine both ship
# glibc prebuilds, which avoids a source compile at install time.
FROM node:20-bookworm-slim AS base
ENV NEXT_TELEMETRY_DISABLED=1
# gosu drops privileges from the root entrypoint to the node user.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates gosu \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app

# ---- dependencies -----------------------------------------------------------
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

# ---- build ------------------------------------------------------------------
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# `npm run build` runs `prisma generate` first. No database is contacted here:
# every data-backed page is `force-dynamic`.
RUN npm run build

# ---- runtime ----------------------------------------------------------------
FROM base AS runner
ENV NODE_ENV=production

# Uploads live on a Railway volume mounted at /data. Create it so the app can
# write even before the volume is attached (local `docker run`, for example).
RUN mkdir -p /data/uploads && chown -R node:node /data

COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/.next ./.next
COPY --from=builder --chown=node:node /app/public ./public
# `next start` re-reads next.config at runtime for server settings such as
# serverActions.bodySizeLimit. Without it here, the server silently falls back
# to defaults (a 1 MB upload cap) even though the value is baked into .next.
COPY --from=builder --chown=node:node /app/next.config.ts ./next.config.ts
COPY --from=builder --chown=node:node /app/src/generated ./src/generated
COPY --from=builder --chown=node:node /app/prisma ./prisma
COPY --from=builder --chown=node:node /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder --chown=node:node /app/scripts ./scripts
COPY --from=builder --chown=node:node /app/package.json ./package.json
RUN chmod +x scripts/docker-entrypoint.sh

# Deliberately NOT `USER node`: the entrypoint starts as root so it can chown
# the freshly mounted volume, then drops to node with gosu before exec'ing the
# app. Running as node here instead would leave the volume unwritable.
ENV UPLOAD_DIR=/data/uploads
EXPOSE 3000

# Fix volume ownership, drop to node, then: migrate, ensure admin, serve.
ENTRYPOINT ["scripts/docker-entrypoint.sh"]
CMD ["npm", "run", "start:migrate"]
