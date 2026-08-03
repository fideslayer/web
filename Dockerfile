# Standalone client service image: static build served by nginx, proxying /api and /artifacts to
# the API service. The runtime-agent-manager is intentionally not exposed through nginx.
# Build context must be apps/web.
FROM node:22 AS build
WORKDIR /src
# The bundled corepack has stale npm signing keys and cannot fetch pnpm.
RUN npm install -g corepack@latest && corepack enable
ENV CI=true
COPY package.json pnpm-lock.yaml ./
COPY . ./
RUN pnpm install --frozen-lockfile && pnpm build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/dist /usr/share/nginx/html
EXPOSE 80
