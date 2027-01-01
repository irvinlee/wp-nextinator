#!/usr/bin/env bash
# Export test sites with the plugin, and check the packages. Only reads from
# the sites. Run setup.sh first.
#
#   ./check-export.sh            the old, new and block sites
#   ./check-export.sh old        only the sites you name
set -euo pipefail
cd "$(dirname "$0")"

# What the plugin doesn't export yet. Each ticket removes its own lines.
not_yet=(
  'media/[0-9]+\.json isn.t in the package'                     # WPN-17
  ': elementor is missing'                                      # WPN-18
  '^elementor\.json: is missing'                                # WPN-18
  ': saved is missing'                                          # WPN-18, WPN-19
  '^block-theme\.json: is missing'                              # WPN-19
  '^(assets|site|archives)\.json: is missing'                   # WPN-18, WPN-20
  ': (path|oldPaths|seo) is missing'                            # WPN-20
  '^(categories|tags|authors)/[0-9]+\.json: pageCount is missing' # WPN-20
)

sites=("$@")
if [[ ${#sites[@]} -eq 0 ]]; then
  sites=(old new block)
fi

packages=$(mktemp -d)
trap 'rm -rf "$packages"' EXIT

for site in "${sites[@]}"; do
  echo "== $site"
  mkdir "$packages/$site"
  docker compose run --rm -T "${site}-cli" sh -c \
    'mkdir /tmp/package && wp eval-file /scripts/check-export.php /tmp/package >&2 && tar -cC /tmp/package .' \
    >"$packages/$site.tar"
  tar -xf "$packages/$site.tar" -C "$packages/$site"

  # The checker exits with 1 when it finds problems, which is expected until every ticket is done.
  found=$(node ../../format/src/cli.ts "$packages/$site" 2>/dev/null) || [[ $? -eq 1 ]]
  unexpected=$(grep -vE "$(IFS='|'; echo "${not_yet[*]}")" <<<"$found" || true)
  if [[ -n $unexpected ]]; then
    echo "The package checker found problems:" >&2
    echo "$unexpected" >&2
    exit 1
  fi
  echo "The package has no problems, except for what isn't exported yet"
done
