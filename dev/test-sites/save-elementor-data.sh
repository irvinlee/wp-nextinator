#!/usr/bin/env bash
# Save the Elementor data of the running old and new sites to elementor-data/.
# Only reads from the sites. The files are replaced only if both sites succeed.
set -euo pipefail
cd "$(dirname "$0")"

running=$(docker compose ps --status running --services)
for service in db old-wp new-wp; do
  if ! grep -qx "$service" <<<"$running"; then
    echo "Error: $service isn't running. Start the test sites with ./setup.sh first." >&2
    exit 1
  fi
done

staging=$(mktemp -d "$PWD/.elementor-data.XXXXXX")
trap 'rm -rf "$staging"' EXIT

for site in old new; do
  mkdir -p "$staging/elementor-data/$site/pages"
  docker compose run --rm -T --no-deps --user "$(id -u):$(id -g)" \
    -v "$staging/elementor-data/$site:/elementor-data" "$site-cli" \
    wp eval-file /scripts/save-elementor-data.php /elementor-data \
    --skip-plugins --skip-themes --exec="define( 'DISABLE_WP_CRON', true );"
done

rm -rf elementor-data
mv "$staging/elementor-data" elementor-data
echo "Saved to $PWD/elementor-data"
