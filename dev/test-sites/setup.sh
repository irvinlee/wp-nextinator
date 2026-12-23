#!/usr/bin/env bash
# Start both test sites, install WordPress, Elementor and the theme, then
# create the made-up test content. Safe to run more than once.
set -euo pipefail
cd "$(dirname "$0")"

docker compose up -d --wait
for site in old new; do
  docker compose run --rm "${site}-cli" sh /scripts/setup-site.sh
  docker compose run --rm "${site}-cli" sh -c \
    'wp eval-file /scripts/content/create-content.php "$0" --user="$ADMIN_USER"' "$site"
done
