#!/usr/bin/env bash
# Start the test sites, install WordPress with each site's theme and plugins,
# then create the made-up test content. Safe to run more than once.
set -euo pipefail
cd "$(dirname "$0")"

create_content() {
  local site=$1
  shift
  docker compose run --rm "${site}-cli" sh -c \
    'wp eval-file "$@" --user="$ADMIN_USER"' sh "$@"
}

docker compose up -d --wait
docker compose exec -T db bash /docker-entrypoint-initdb.d/10-site-databases.sh
for site in old new block; do
  docker compose run --rm "${site}-cli" sh /scripts/setup-site.sh
done
create_content old /scripts/content/create-content.php old
create_content new /scripts/content/create-content.php new
create_content block /scripts/content/create-block-content.php
