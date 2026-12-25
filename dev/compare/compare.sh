#!/usr/bin/env bash
# Compares the converted test pages with their WordPress originals.
#
#   dev/compare/compare.sh
#
# Needs Docker and these running servers:
#   http://localhost:8081, http://localhost:8082   the test sites
#   http://localhost:3000                          the prototype
#   http://127.0.0.1:3031                          FocusReactive's project, made from the new site
#
# Replaces qa-results/page-comparison/, which git ignores:
#   screenshots/<page>-<width>-<version>.png
#   side-by-side/<page>-<width>.png
#   measurements.json
set -euo pipefail

folder="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$(cd "$folder/../.." && pwd)"
output="$root/qa-results/page-comparison"
rm -rf "$output"
mkdir -p "$output/screenshots" "$output/side-by-side"

mounts=(-v "$folder/compare.mjs:/compare/compare.mjs:ro" -v "$output:/output")
if [[ "$(docker info --format '{{.OperatingSystem}}')" == "Docker Desktop" ]]; then
  mounts+=(-v "$root/dev/qa/docker-desktop.config.json:/compare/browser.json:ro")
fi

exec docker run --rm --init \
  --network host \
  --ipc host \
  --user "$(id -u):$(id -g)" \
  -e HOME=/tmp \
  "${mounts[@]}" \
  --entrypoint node \
  mcr.microsoft.com/playwright/mcp:v0.0.88 /compare/compare.mjs
