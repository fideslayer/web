# Next.js production server. The browser receives only public values;
# private service credentials stay in this server process.
FROM node:22 AS build
WORKDIR /src
RUN npm install -g corepack@latest && corepack enable
ENV CI=true
ARG VITE_AUTH0_DOMAIN
ARG VITE_AUTH0_CLIENT_ID
ARG VITE_AUTH0_AUDIENCE
ARG VITE_AGENT_MCP_AUDIENCE
ARG VITE_APP_VERSION=development
ARG VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=/v1/traces
ARG VITE_POSTHOG_HOST=/ingest
ARG VITE_POSTHOG_KEY=
# VITE_* values above are optional build-time fallbacks. At run time the container
# environment overrides them through /config.js; on-prem builds pass none.
# API_ORIGIN, AGENT_RUNTIME_ORIGIN and OTEL_COLLECTOR_ORIGIN are read at run time too.
ARG API_ORIGIN
ARG AGENT_RUNTIME_ORIGIN
ARG OTEL_COLLECTOR_ORIGIN
ENV VITE_AUTH0_DOMAIN=${VITE_AUTH0_DOMAIN}
ENV VITE_AUTH0_CLIENT_ID=${VITE_AUTH0_CLIENT_ID}
ENV VITE_AUTH0_AUDIENCE=${VITE_AUTH0_AUDIENCE}
ENV VITE_AGENT_MCP_AUDIENCE=${VITE_AGENT_MCP_AUDIENCE}
ENV VITE_APP_VERSION=${VITE_APP_VERSION}
ENV VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=${VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT}
ENV VITE_POSTHOG_HOST=${VITE_POSTHOG_HOST}
ENV VITE_POSTHOG_KEY=${VITE_POSTHOG_KEY}
COPY package.json pnpm-lock.yaml ./
COPY . ./
RUN pnpm install --frozen-lockfile && pnpm build:next

FROM node:22-alpine
ARG VITE_AUTH0_DOMAIN
WORKDIR /app
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV MCP_AUTH0_DOMAIN=${VITE_AUTH0_DOMAIN}
ENV PORT=80
COPY --from=build /src/.next/standalone ./
COPY --from=build /src/.next/static ./.next/static
COPY --from=build /src/public ./public
EXPOSE 80
CMD ["node", "server.js"]
