#!/bin/sh
# Runs inside a wordpress:cli container. Installs WordPress, the pinned
# Elementor version and Hello Elementor. Safe to run more than once.
set -eu

: "${SITE_URL:?}" "${SITE_TITLE:?}" "${ADMIN_USER:?}" "${ADMIN_PASSWORD:?}" \
  "${ADMIN_EMAIL:?}" "${ELEMENTOR_VERSION:?}" "${HELLO_ELEMENTOR_VERSION:?}"

# The WordPress container copies core files and writes wp-config.php on start.
tries=0
until [ -f /var/www/html/wp-config.php ] && wp db query 'SELECT 1' >/dev/null 2>&1; do
  tries=$((tries + 1))
  if [ "$tries" -gt 60 ]; then
    echo "WordPress files or database not ready after 2 minutes" >&2
    exit 1
  fi
  sleep 2
done

if ! wp core is-installed 2>/dev/null; then
  wp core install --url="$SITE_URL" --title="$SITE_TITLE" \
    --admin_user="$ADMIN_USER" --admin_password="$ADMIN_PASSWORD" \
    --admin_email="$ADMIN_EMAIL" --skip-email
fi

wp rewrite structure '/%postname%/' --quiet

installed_version() {
  wp "$1" get "$2" --field=version 2>/dev/null || true
}

if [ "$(installed_version theme hello-elementor)" != "$HELLO_ELEMENTOR_VERSION" ]; then
  wp theme install hello-elementor --version="$HELLO_ELEMENTOR_VERSION" --force
fi
wp theme is-active hello-elementor || wp theme activate hello-elementor
wp theme auto-updates disable hello-elementor >/dev/null 2>&1 || true

if [ "$(installed_version plugin elementor)" != "$ELEMENTOR_VERSION" ]; then
  wp plugin install elementor --version="$ELEMENTOR_VERSION" --force
fi
wp plugin is-active elementor || wp plugin activate elementor
wp plugin auto-updates disable elementor >/dev/null 2>&1 || true

echo "$SITE_URL: WordPress $(wp core version)," \
  "Elementor $(installed_version plugin elementor)," \
  "Hello Elementor $(installed_version theme hello-elementor)," \
  "PHP $(php -r 'echo PHP_VERSION;')"
