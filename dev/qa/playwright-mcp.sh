#!/usr/bin/env bash
# Starts the Playwright MCP server in Docker for the QA agent
# (.claude/agents/qa.md). Talks MCP over stdin/stdout, so print nothing here.
#
# The browser opens the same http://localhost URLs as you. Host networking is
# enough on Linux. Docker Desktop runs containers in its own VM, where localhost
# misses servers started directly in WSL or macOS, so there the browser resolves
# localhost to the real host instead.
#
# Only qa-results/ is mounted, at its real path, so screenshots land there and
# the browser container can't read the rest of the repository.
set -euo pipefail

image="mcr.microsoft.com/playwright/mcp:v0.0.88"
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
results="$root/qa-results"
mkdir -p "$results"

mounts=(-v "$results:$results")
options=(--isolated --output-dir "$results")
if [[ "$(docker info --format '{{.OperatingSystem}}')" == "Docker Desktop" ]]; then
  mounts+=(-v "$root/dev/qa/docker-desktop.config.json:/tmp/qa-config.json:ro")
  options+=(--config /tmp/qa-config.json)
fi

exec docker run -i --rm \
  --network host \
  --ipc host \
  --user "$(id -u):$(id -g)" \
  -e HOME=/tmp \
  "${mounts[@]}" \
  -w "$root" \
  "$image" "${options[@]}"
