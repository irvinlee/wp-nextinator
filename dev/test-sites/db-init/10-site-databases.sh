#!/bin/bash
# Creates one database and user per test site. Runs when the database volume is
# first created, and from setup.sh, so older volumes get new sites too.
set -euo pipefail

for site in old new block features; do
  password_var="${site^^}_DB_PASSWORD"
  mariadb --protocol=socket -uroot -p"${MARIADB_ROOT_PASSWORD}" <<SQL
CREATE DATABASE IF NOT EXISTS wp_${site} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'wp_${site}'@'%' IDENTIFIED BY '${!password_var}';
GRANT ALL PRIVILEGES ON wp_${site}.* TO 'wp_${site}'@'%';
SQL
done
