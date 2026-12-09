# syntax=docker/dockerfile:1.6
# Monorepo build for apps/app (grotinz-app).
# Build context: grotinz-hackathon repo root.
# Note: Solidity packages are not in this public snapshot; configure PLATFORM_CONTRACT_ADDRESS to the Arc deploy.

FROM node:22.18.0-bookworm-slim AS base
WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates git python3 build-essential \
  && rm -rf /var/lib/apt/lists/* \
  && corepack enable \
  && corepack prepare pnpm@9.12.0 --activate

FROM base AS deps
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json .npmrc ./
COPY apps/app/package.json ./apps/app/
ENV NODE_ENV=development HUSKY=0 CI=true
RUN pnpm install --frozen-lockfile --filter grotinz-app...

FROM base AS builder
WORKDIR /app
ENV NODE_ENV=production HUSKY=0 CI=true NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/app/node_modules ./apps/app/node_modules
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json .npmrc ./
COPY apps/app ./apps/app

RUN pnpm --filter grotinz-app build

FROM node:22.18.0-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=builder /app/apps/app ./apps/app
COPY --from=builder /app/node_modules ./node_modules
WORKDIR /app/apps/app
EXPOSE 3000
CMD ["pnpm", "start"]
