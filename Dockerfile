# Standalone client service image: static build served by nginx, proxying /api and /artifacts to
# the API service. The runtime-agent-manager is intentionally not exposed through nginx.
# Build context is the repository root.
FROM node:22 AS build
WORKDIR /src
# The bundled corepack has stale npm signing keys and cannot fetch pnpm.
RUN npm install -g corepack@latest && corepack enable
ENV CI=true
ARG VITE_AUTH0_DOMAIN
ARG VITE_AUTH0_CLIENT_ID
ARG VITE_AUTH0_AUDIENCE
ARG VITE_AGENT_MCP_AUDIENCE
ARG VITE_APP_VERSION=development
# The public-environment schema rejects an empty value. Keep static-image builds
# valid when no external collector endpoint is configured.
ARG VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=/v1/traces
ENV VITE_AUTH0_DOMAIN=${VITE_AUTH0_DOMAIN}
ENV VITE_AUTH0_CLIENT_ID=${VITE_AUTH0_CLIENT_ID}
ENV VITE_AUTH0_AUDIENCE=${VITE_AUTH0_AUDIENCE}
ENV VITE_AGENT_MCP_AUDIENCE=${VITE_AGENT_MCP_AUDIENCE}
ENV VITE_APP_VERSION=${VITE_APP_VERSION}
ENV VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=${VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT}
COPY package.json pnpm-lock.yaml ./
COPY . ./
RUN pnpm install --frozen-lockfile && pnpm build

# Track the maintained NGINX mainline Alpine image for operating-system security fixes.
FROM nginx:mainline-alpine
ARG VITE_AUTH0_DOMAIN
ENV MCP_AUTH0_DOMAIN=${VITE_AUTH0_DOMAIN}
# The official entrypoint renders templates with the container environment,
# keeping the Auth Service key out of the browser bundle.
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /src/dist /usr/share/nginx/html
EXPOSE 80
