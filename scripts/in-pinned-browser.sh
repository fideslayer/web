#!/usr/bin/env sh
# Runs screenshot and browser checks inside one pinned Playwright image so every OS produces
# the same pixels. Host fonts, GPU and Chromium builds no longer matter.
#
# Host:      sh scripts/in-pinned-browser.sh <command> [args...]
# Container: PINNED_BROWSER=1 is set; the arguments run directly.
set -eu

# Keep the tag version equal to @playwright/test in package.json. The
# playwright-dependency-alignment test checks it. Bump the digest with the tag.
PLAYWRIGHT_IMAGE="mcr.microsoft.com/playwright:v1.62.1-noble@sha256:dcc5531e97840b9b5e794f2814476b21571c5124a3fca2267d73041f56e7580e"

if [ "${PINNED_BROWSER:-}" = 1 ]; then
  export HOME=/tmp/home COREPACK_HOME=/tmp/corepack COREPACK_ENABLE_DOWNLOAD_PROMPT=0
  export NEXT_TELEMETRY_DISABLED=1
  mkdir -p "$HOME" "$COREPACK_HOME" /tmp/bin
  corepack enable --install-directory /tmp/bin
  PATH="/tmp/bin:$PATH"
  export PATH
  cd /work
  # Install into container-only node_modules. Host installs are never reused.
  pnpm install --frozen-lockfile --ignore-scripts --store-dir /pnpm-store
  (cd design-system && pnpm install --frozen-lockfile --ignore-scripts --store-dir /pnpm-store)
  exec "$@"
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker is required for screenshot and browser checks. Install Docker (Docker Desktop on macOS, Docker Engine on Linux), then rerun." >&2
  exit 1
fi
if ! docker info >/dev/null 2>&1; then
  echo "Docker is installed but its daemon is not reachable. Start Docker, or on Linux add your user to the docker group, then rerun." >&2
  exit 1
fi

root=$(cd "$(dirname "$0")/.." && pwd)
cache="${XDG_CACHE_HOME:-$HOME/.cache}/fideslayer-web/screenshots-$(printf '%s' "$root" | cksum | cut -d' ' -f1)"
mkdir -p "$cache/node_modules" "$cache/design-system-node_modules" "$cache/pnpm-store"

# Container node_modules shadow the host copies, so host Mac or Linux binaries never run in the container.
exec docker run --rm --init --ipc=host \
  --user "$(id -u):$(id -g)" \
  -e PINNED_BROWSER=1 \
  -e VITE_AUTH0_DOMAIN -e VITE_AUTH0_CLIENT_ID -e VITE_AUTH0_AUDIENCE -e VITE_AGENT_MCP_AUDIENCE \
  -v "$root:/work" \
  -v "$cache/node_modules:/work/node_modules" \
  -v "$cache/design-system-node_modules:/work/design-system/node_modules" \
  -v "$cache/pnpm-store:/pnpm-store" \
  -w /work \
  "$PLAYWRIGHT_IMAGE" \
  sh /work/scripts/in-pinned-browser.sh "$@"
