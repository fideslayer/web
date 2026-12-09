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
  # Concurrent containers share this cache: the lock lets one install at a time, and the rest find the stamp.
  exec 9>node_modules/.pinned-install.lock
  flock 9
  stamp="node_modules/.pinned-install-$(cat pnpm-lock.yaml design-system/pnpm-lock.yaml | cksum | cut -d' ' -f1)"
  if [ ! -f "$stamp" ]; then
    pnpm install --frozen-lockfile --ignore-scripts --store-dir /pnpm-store
    (cd design-system && pnpm install --frozen-lockfile --ignore-scripts --store-dir /pnpm-store)
    rm -f node_modules/.pinned-install-[0-9]*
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
# The pnpm store is shared by every checkout, so a fresh install copies packages instead of downloading them.
store="$base/pnpm-store"
# Container node_modules are about 3 GB per checkout. Concurrent runs of one checkout share them.
cache="$base/screenshots-$(printf '%s' "$root" | cksum | cut -d' ' -f1)"

# True when a file in <dir>/.holders is named after a live process, or a live process names
# <dir> in its arguments. The second case covers the docker run of a wrapper without holders.
held() {
  for holder in "$1"/.holders/*; do
    if [ -e "$holder" ] && kill -0 "${holder##*/}" 2>/dev/null; then return 0; fi
  done
  case $(ps -e -o args=) in *"$1/"*) return 0 ;; esac
  return 1
}

# Runs killed with SIGKILL, or checkouts that no longer exist, leave a folder behind.
# Delete the ones older than 60 minutes that no live run holds.
for old in "$base"/screenshots-*; do
  if [ -d "$old" ] && [ "$old" != "$cache" ] && [ -n "$(find "$old" -maxdepth 0 -mmin +60)" ] && ! held "$old"; then
    rm -rf "$old"
  fi
done

mkdir -p "$cache/node_modules" "$cache/design-system-node_modules" "$cache/.holders" "$store"
touch "$cache/.holders/$$"
# The last run of this checkout to exit deletes the folder, on success, failure or signal.
# ponytail: check-then-delete can race a sibling that starts in the same instant; add a lock if it shows up.
cleanup() {
  rm -f "$cache/.holders/$$"
  held "$cache" || rm -rf "$cache"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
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
docker run --rm --init --ipc=host --platform linux/amd64 \
  --user "$(id -u):$(id -g)" \
  -e PINNED_BROWSER=1 -e PINNED_ROOT="$root" \
  -e SCREENSHOT_ROUTE_OUTPUTS -e SCREENSHOT_STORY_IMPORT_PATHS -e SCREENSHOT_STORYBOOK_NARROW \
  -e VITE_AUTH0_DOMAIN=storybook.example.test \
  -e VITE_AUTH0_CLIENT_ID=storybook-client \
  -e VITE_AUTH0_AUDIENCE=storybook-audience \
  -e VITE_AGENT_MCP_AUDIENCE=storybook-mcp-audience \
  -v "$root:$root" \
  -v "$gitcommon:$gitcommon:ro" \
  -v "$cache/node_modules:$root/node_modules" \
  -v "$cache/design-system-node_modules:$root/design-system/node_modules" \
  -v "$store:/pnpm-store" \
  -w "$root" \
  "$PLAYWRIGHT_IMAGE" \
  sh "$root/scripts/in-pinned-browser.sh" "$@"
