# Local test sites

Two WordPress sites with Elementor, run with Docker Compose, for developing and testing the plugin and converter. All content on them is made up.

| Site | URL | WordPress | PHP | Elementor | Purpose |
| --- | --- | --- | --- | --- | --- |
| Old | http://localhost:8081 | 6.8 | 8.1 | 3.35.9 | Oldest supported versions, older data format |
| New | http://localhost:8082 | 7.2 | 8.4 | 4.4.4 | Current versions, newer data format, and pages mixing both |

Both use the Hello Elementor theme (3.5.2) and share one MariaDB 11.8 server, with a separate database for each site. Automatic updates are off, so the versions stay pinned.

## Use

Needs Docker with Compose. Run from this folder:

```bash
./setup.sh                 # start both sites and install everything (safe to rerun)
docker compose stop        # stop, keeping all data
docker compose start       # start again
docker compose down -v     # delete the sites and all their data
```

Log in at `/wp-admin` with user `admin` and password `admin-local-only`.

Run WP-CLI on a site:

```bash
docker compose run --rm old-cli wp plugin list
docker compose run --rm new-cli wp option get siteurl
```

## Security

These sites are for your own computer only. Ports bind to `127.0.0.1`, and the default passwords are throwaway values written into `compose.yaml`. To change them, copy `.env.example` to `.env`. Database passwords only change on a fresh database volume (`docker compose down -v`).

## Not covered

No official WordPress image pairs WordPress 6.8 with PHP 7.4, the oldest PHP the plugin supports. PHP 7.4 compatibility needs a separate check.
