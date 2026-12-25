#!/usr/bin/env bash
# Records a demo script as a video. Needs Docker.
#
#   record.sh path/to/menu-tabs.mjs          # demo-recordings/menu-tabs/menu-tabs.mp4
#   record.sh path/to/menu-tabs.mjs --gif    # also menu-tabs.gif
#
# The browser container sees only the demo script and its output folder.
# DEMO_PASSWORD is passed on if it is set.
set -euo pipefail

if [[ $# -lt 1 || $# -gt 2 || ! -f "$1" || "$1" != *.mjs || "${2:---gif}" != "--gif" ]]; then
  echo "Usage: record.sh <demo script>.mjs [--gif]" >&2
  exit 2
fi

scripts="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$(cd "$scripts/../../../.." && pwd)"
demo="$(realpath "$1")"
name="$(basename "$demo" .mjs)"
output="$root/demo-recordings/$name"
mkdir -p "$output"

image="wp-nextinator-demo-recorder"
docker build --quiet --tag "$image" - < "$scripts/Dockerfile" > /dev/null

mounts=(
  -v "$scripts/record.mjs:/recorder/record.mjs:ro"
  -v "$demo:/recorder/demo.mjs:ro"
  -v "$output:/output"
)
if [[ "$(docker info --format '{{.OperatingSystem}}')" == "Docker Desktop" ]]; then
  mounts+=(-v "$root/dev/qa/docker-desktop.config.json:/recorder/browser.json:ro")
fi

docker run --rm --init \
  --network host \
  --ipc host \
  --user "$(id -u):$(id -g)" \
  -e HOME=/tmp \
  -e DEMO_PASSWORD \
  "${mounts[@]}" \
  --entrypoint node \
  "$image" /recorder/record.mjs "$name" "${2:-}"

echo "Saved in $output"
