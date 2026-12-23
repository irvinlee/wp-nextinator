#!/usr/bin/env bash
# Start both test sites and install WordPress, Elementor and the theme.
# Safe to run more than once.
set -euo pipefail
cd "$(dirname "$0")"

docker compose up -d --wait
for site in old new; do
  docker compose run --rm "${site}-cli" sh /scripts/setup-site.sh
done
