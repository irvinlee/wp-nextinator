#!/usr/bin/env bash
# Runs a command with PHP 7.4 and Composer in Docker, for machines without them:
#
#   cd plugin
#   ../dev/php.sh composer install
#   ../dev/php.sh composer test
#   PHP_VERSION=8.4 ../dev/php.sh composer test     # with another PHP version
#
# The command runs in the current folder, as you. It can see this repository
# and the current folder, and nothing else on your computer. Downloads are kept
# in ~/.cache/wp-nextinator-php, which is safe to delete.
set -euo pipefail

version="${PHP_VERSION:-7.4}"
image="wp-nextinator-php:$version"
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
here="$(pwd -P)"
cache="${XDG_CACHE_HOME:-$HOME/.cache}/wp-nextinator-php"

docker build --quiet --build-arg "PHP_VERSION=$version" --tag "$image" "$root/dev/php" >/dev/null

# Docker would create missing folders as root.
mkdir -p "$cache"

options=(-v "$root:$root" -v "$cache:/cache")
if [[ "$here/" != "$root/"* ]]; then
  options+=(-v "$here:$here")
fi

exec docker run --rm -i --init \
  --user "$(id -u):$(id -g)" \
  -e HOME=/cache \
  -e COMPOSER_HOME=/cache/composer \
  "${options[@]}" \
  -w "$here" \
  "$image" "$@"
