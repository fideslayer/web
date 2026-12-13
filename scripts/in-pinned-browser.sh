#!/usr/bin/env sh
# Runs screenshot and browser checks inside one pinned Playwright image so every OS produces
# the same pixels. Host fonts, GPU and Chromium builds no longer matter.
#
# Host:      sh scripts/in-pinned-browser.sh <command> [args...]
# Container: PINNED_BROWSER=1 is set; the arguments run directly.
set -eu

# Keep the tag version equal to @playwright/test in package.json. The
# playwright-dependency-alignment test checks it. Bump the digest with the tag.
# The digest is the linux/amd64 manifest, so every host renders on amd64.
# Apple Silicon runs it under emulation, which is slower.
PLAYWRIGHT_IMAGE="mcr.microsoft.com/playwright:v1.62.1-noble@sha256:c091b21d9fae78c76e85cd4356431e9b018402f172a214fc7d7a5e9a7e29d8ac"

if [ "${PINNED_BROWSER:-}" = 1 ]; then
  export HOME=/tmp/home COREPACK_HOME=/tmp/corepack COREPACK_ENABLE_DOWNLOAD_PROMPT=0
  export NEXT_TELEMETRY_DISABLED=1
  mkdir -p "$HOME" "$COREPACK_HOME" /tmp/bin
  corepack enable --install-directory /tmp/bin
  PATH="/tmp/bin:$PATH"
  export PATH
  cd "$PINNED_ROOT"
  # Install into container-only node_modules. Host installs are never reused.
  # The cached node_modules keeps a stamp keyed by both lockfiles, so an unchanged lockfile skips the install.
  # Containers of one key (lockfiles and depth) share this cache: the lock lets one install at a time, and the rest find the stamp.
  # Different roots install into the shared /pnpm/store at once; pnpm stores tolerate that.
  exec 9>node_modules/.pinned-install.lock
  flock 9
  stamp="node_modules/.pinned-install-$(cat pnpm-lock.yaml design-system/pnpm-lock.yaml | cksum | cut -d' ' -f1)"
  # Each virtual store sits inside its own node_modules, the default pnpm layout. Packages walk up from it to the
  # root node_modules, so Storybook finds its framework, and a pruned /pnpm/$PINNED_KEY drops the stamp with it.
  if [ ! -f "$stamp" ] || [ ! -d design-system/node_modules/.pnpm ]; then
    pnpm install --frozen-lockfile --ignore-scripts --store-dir /pnpm/store --config.virtual-store-dir="/pnpm/$PINNED_KEY/node_modules/.pnpm"
    (cd design-system && pnpm install --frozen-lockfile --ignore-scripts --store-dir /pnpm/store --config.virtual-store-dir="/pnpm/$PINNED_KEY/design-system/node_modules/.pnpm")
    touch "$stamp"
  fi
  flock -u 9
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
base="${XDG_CACHE_HOME:-$HOME/.cache}/fideslayer-web"
# Key by lockfile contents and root depth, not checkout path: clones and worktrees at one depth with the same lockfiles
# share one folder. pnpm's relative symlinks depend on depth, so each depth gets its own folder.
lock=$(cat "$root/pnpm-lock.yaml" "$root/design-system/pnpm-lock.yaml")
depth=$(printf '%s' "$root" | tr -cd / | wc -c | tr -d ' ')
key="pinned-$(printf '%s\n' "$lock" | cksum | cut -d' ' -f1)-$depth"
# One pnpm dir for every checkout and worktree, mounted once at /pnpm: the content-addressed store and each root's
# node_modules share a mount, so a new worktree hardlinks packages from the store, not downloads or copies them.
# Each key's node_modules is mounted at the root, and the virtual store stays inside it at /pnpm/<key>.
store="$base/pnpm"
mkdir -p "$store/$key/node_modules" "$store/$key/design-system/node_modules"
# shortcut: age is the folder mtime, which does not move when a running checkout reads it; a last-used stamp would be exact.
find "$store" -maxdepth 1 -name 'pinned-*' ! -name "$key" -mtime +14 -exec rm -rf {} +
# Create the mount points as this user. Docker would otherwise create them as root on Linux.
mkdir -p "$root/node_modules" "$root/design-system/node_modules"

# Linux arm64 hosts need qemu binfmt to run the linux/amd64 image. Fail with the fix, not a crash.
arch=${PINNED_UNAME_M:-$(uname -m)}
if [ "$(uname -s)" = Linux ] && { [ "$arch" = aarch64 ] || [ "$arch" = arm64 ]; }; then
  if ! docker run --rm --platform linux/amd64 "$PLAYWRIGHT_IMAGE" true >/dev/null 2>&1; then
    echo "This Linux arm64 host cannot run the linux/amd64 pinned image. Install qemu user emulation and binfmt, for example: sudo apt-get install qemu-user-static binfmt-support. On NixOS set boot.binfmt.emulatedSystems = [ \"x86_64-linux\" ]. Then rerun." >&2
    exit 1
  fi
fi

# Fixed fixture values, never host values, so the environment cannot change rendering.
# The git common dir is mounted read-only at its host path, so worktree git metadata resolves.
gitcommon=$(git -C "$root" rev-parse --path-format=absolute --git-common-dir)

# The repo is mounted at its host path, so relative submodule git paths resolve the same.
# Container node_modules shadow the host copies, so host Mac or Linux binaries never run in the container.
exec docker run --rm --init --ipc=host --platform linux/amd64 \
  --user "$(id -u):$(id -g)" \
  -e PINNED_BROWSER=1 -e PINNED_ROOT="$root" -e PINNED_KEY="$key" \
  -e SCREENSHOT_ROUTE_OUTPUTS -e SCREENSHOT_STORY_IMPORT_PATHS -e SCREENSHOT_STORYBOOK_NARROW \
  -e ROUTE_SCREENSHOTS_TIMEOUT_SECONDS \
  -e VITE_AUTH0_DOMAIN=storybook.example.test \
  -e VITE_AUTH0_CLIENT_ID=storybook-client \
  -e VITE_AUTH0_AUDIENCE=storybook-audience \
  -e VITE_AGENT_MCP_AUDIENCE=storybook-mcp-audience \
  -v "$root:$root" \
  -v "$gitcommon:$gitcommon:ro" \
  -v "$store:/pnpm" \
  -v "$store/$key/node_modules:$root/node_modules" \
  -v "$store/$key/design-system/node_modules:$root/design-system/node_modules" \
  -w "$root" \
  "$PLAYWRIGHT_IMAGE" \
  sh "$root/scripts/in-pinned-browser.sh" "$@"
