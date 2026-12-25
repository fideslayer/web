#!/usr/bin/env sh
# Prepares this checkout for dev, test and local verification. Holds no secrets and starts nothing.
# Safe to run again. It covers web only: the auth-service and registry repositories own their setup.
set -eu
cd "$(dirname "$0")/.."

run_code="$(date -u +%s)-$$"

fail() {
  echo "setup: $1 Run code: $run_code" >&2
  exit 1
}

command -v git >/dev/null 2>&1 || fail "git is missing. Install git, then rerun."
command -v node >/dev/null 2>&1 || fail "node is missing. Install Node.js 24, then rerun."
command -v pnpm >/dev/null 2>&1 || fail "pnpm is missing. Run 'corepack enable', then rerun."

echo "setup: checking out the submodules"
git submodule update --init || fail "the submodules could not be checked out. See the git error above."

echo "setup: installing dependencies"
# Callers have no terminal: CI=true stops the pnpm prompts, the second variable stops the corepack prompt.
CI=true COREPACK_ENABLE_DOWNLOAD_PROMPT=0 pnpm install --frozen-lockfile ||
  fail "the dependencies could not be installed. See the pnpm error above."

if [ ! -e .env.local ]; then
  cp .env.example .env.local ||
    fail "we could not make .env.local from .env.example. See the cp error above, then rerun."
  echo "setup: made .env.local from .env.example"
fi
if [ -z "${VITE_AUTH0_CLIENT_ID:-}" ] && grep -q '^VITE_AUTH0_CLIENT_ID=replace-with-' .env.local; then
  echo "setup: sign-in will not work until VITE_AUTH0_CLIENT_ID is set in .env.local or the environment"
fi
echo "setup: done. Start the app with 'pnpm dev' on http://localhost:5173"
