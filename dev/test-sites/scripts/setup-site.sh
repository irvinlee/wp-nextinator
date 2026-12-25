#!/bin/sh
# Runs inside a wordpress:cli container. Installs WordPress with the pinned
# theme and plugins, and activates our plugin. Safe to run more than once.
#
# THEME is name:version. PLUGINS is a list of them, separated by spaces.
set -eu

: "${SITE_URL:?}" "${SITE_TITLE:?}" "${ADMIN_USER:?}" "${ADMIN_PASSWORD:?}" \
  "${ADMIN_EMAIL:?}" "${THEME:?}" "${PLUGINS?}"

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

theme=${THEME%%:*}
theme_version=${THEME#*:}
if [ "$(installed_version theme "$theme")" != "$theme_version" ]; then
  wp theme install "$theme" --version="$theme_version" --force
fi
wp theme is-active "$theme" || wp theme activate "$theme"
wp theme auto-updates disable "$theme" >/dev/null 2>&1 || true

for plugin_version in $PLUGINS; do
  plugin=${plugin_version%%:*}
  version=${plugin_version#*:}
  if [ "$(installed_version plugin "$plugin")" != "$version" ]; then
    wp plugin install "$plugin" --version="$version" --force
  fi
  wp plugin is-active "$plugin" || wp plugin activate "$plugin"
  wp plugin auto-updates disable "$plugin" >/dev/null 2>&1 || true
done

wp plugin is-active wp-nextinator || wp plugin activate wp-nextinator

echo "$SITE_URL: WordPress $(wp core version), PHP $(php -r 'echo PHP_VERSION;'), $THEME $PLUGINS"
