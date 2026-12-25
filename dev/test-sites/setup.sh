#!/usr/bin/env bash
# Start the test sites, install WordPress with each site's theme and plugins,
# then create the made-up test content. Safe to run more than once.
#
#   ./setup.sh            the old, new and block sites
#   ./setup.sh features   only the sites you name
set -euo pipefail
cd "$(dirname "$0")"

create_content() {
  local site=$1
  shift
  docker compose run --rm "${site}-cli" sh -c \
    'wp eval-file "$@" --user="$ADMIN_USER"' sh "$@"
}

sites=("$@")
if [[ ${#sites[@]} -eq 0 ]]; then
  sites=(old new block)
fi

docker compose up -d --wait db "${sites[@]/%/-wp}"
docker compose exec -T db bash /docker-entrypoint-initdb.d/10-site-databases.sh
for site in "${sites[@]}"; do
  docker compose run --rm "${site}-cli" sh /scripts/setup-site.sh
  case "$site" in
    old | new) create_content "$site" /scripts/content/create-content.php "$site" ;;
    block) create_content block /scripts/content/create-block-content.php ;;
    features) create_content features /scripts/content/create-feature-content.php --context=admin ;;
  esac
done
