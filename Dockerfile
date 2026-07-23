# Standalone client service image: static build served by nginx, proxying /runtime-agent-manager to the
# one-container runtime-agent-manager service and /api /artifacts to the API service.
# Build context must be the repo root.
FROM node:22 AS build
WORKDIR /src
# The bundled corepack has stale npm signing keys and cannot fetch pnpm.
RUN npm install -g corepack@latest && corepack enable
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/web ./apps/web
COPY packages/shared ./packages/shared
COPY runtimes/harness/package.json ./runtimes/harness/package.json
RUN pnpm install --filter web --frozen-lockfile && pnpm --filter web build

FROM nginx:1.27-alpine
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/apps/web/dist /usr/share/nginx/html
EXPOSE 80
