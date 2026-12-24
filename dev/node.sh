#!/usr/bin/env bash
# Runs a command with Node.js 24 in Docker, for machines without it:
#
#   dev/node.sh node --version
#   dev/node.sh pnpm test
#   PORT=3000 dev/node.sh pnpm start     # also opens http://localhost:3000
#
# The command runs in the current folder, as you. It can see this repository
# and the current folder, and nothing else on your computer. Downloads are kept
# in ~/.cache/wp-nextinator-node, which is safe to delete.
set -euo pipefail

image="node:24-slim"
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
here="$(pwd -P)"
cache="${XDG_CACHE_HOME:-$HOME/.cache}/wp-nextinator-node"

# Docker would create missing folders as root.
mkdir -p "$cache/bin"

options=(-v "$root:$root" -v "$cache:/cache")
if [[ "$here/" != "$root/"* ]]; then
  options+=(-v "$here:$here")
fi
if [[ -n "${PORT:-}" ]]; then
  options+=(-p "127.0.0.1:$PORT:$PORT" -e PORT="$PORT" -e HOSTNAME=0.0.0.0)
fi

# pnpm comes from Corepack, in the version package.json asks for.
exec docker run --rm -i --init \
  --user "$(id -u):$(id -g)" \
  -e HOME=/cache \
  -e pnpm_config_store_dir=/cache/pnpm-store \
  -e COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
  -e NEXT_TELEMETRY_DISABLED=1 \
  "${options[@]}" \
  -w "$here" \
  "$image" sh -c '
    [ -e /cache/bin/pnpm ] || corepack enable --install-directory /cache/bin pnpm
    PATH="/cache/bin:$PATH" exec "$@"
  ' sh "$@"
