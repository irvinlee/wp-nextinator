# Local test sites

Four WordPress sites, three with Elementor and one with a block theme, run with Docker Compose, for developing and testing the plugin and converter. All content on them is made up.

| Site | URL | WordPress | PHP | Theme | Plugins | Purpose |
| --- | --- | --- | --- | --- | --- | --- |
| Old | http://localhost:8081 | 6.8 | 8.1 | Hello Elementor 3.5.2 | Elementor 3.35.9 | Oldest supported versions, older data format |
| New | http://localhost:8082 | 7.2 | 8.4 | Hello Elementor 3.5.2 | Elementor 4.4.4, Yoast SEO 29.1 | Current versions, newer data format, and pages mixing both |
| Block | http://localhost:8083 | 7.2 | 8.4 | Twenty Twenty-Five 1.5 | none | Pages made with blocks, and a customized block theme |
| Features | http://localhost:8087 | 7.2 | 8.4 | Hello Elementor 3.5.2 | Elementor 4.4.4 | Nearly every feature of the free Elementor plugin. Only starts when asked for |

They share one MariaDB 11.8 server, with a separate database for each site. Automatic updates are off, so the versions stay pinned. The plugin in `plugin/` is mounted into every site and activated, so code changes show up right away.

## Test content

`setup.sh` creates the same made-up content each time (a fictional bakery). On the two Elementor sites it comes from `scripts/content/create-content.php`:

| Page | Sites | What it covers |
| --- | --- | --- |
| Our story (`/`, front page) | both | Older format: sections, columns, an inner section, heading, text, image, button, classic tabs |
| Our menu (`/our-menu/`) | both | Older format: containers, inner containers, icon list, nested tabs, image caption |
| Visit us (`/visit-us/`) | new | Newer format: Elementor 4 flexbox, div block, heading, paragraph, button, image, divider, local styles, global variables |
| Catering (`/catering/`) | new | Both formats on one page, including an Elementor 4 paragraph inside an older-format container |
| Seasonal specials | both | Draft page |

Also: global colors and fonts in the Elementor kit (used by older-format widgets through `__globals__`), three Elementor 4 global variables on the new site, three placeholder images, four posts with fixed dates (one a draft) in two categories, and a header menu with pages, a category and a custom link.

On the new site, Yoast SEO has a custom title and description for the front page, Our menu and one post, two of them with Yoast's placeholders. Everything else keeps Yoast's defaults.

Pages are saved through Elementor's own `Document::save()`, which validates each element. The script then compares the saved `_elementor_data` with what it sent and stops with an error if Elementor dropped any element, style or style property, or changed any element's settings. Element IDs come from the page slug, so reruns save identical data. Global variable IDs are random, because Elementor makes them.

Things the content shows about the data:

- `_elementor_version` on a page is the Elementor version that last saved it, not the format of its elements. On the new site, older-format pages also say `4.4.4`. Detect the format per element: Elementor 4 elements have typed settings (`{"$$type": ..., "value": ...}`), a `styles` field and a `version` field.
- Elementor 4 has no `background-color` style property. It uses `background` with a `color` inside, and silently drops properties it doesn't know.

On the block site, the content comes from `scripts/content/create-block-content.php`:

| Content | What it covers |
| --- | --- |
| Welcome (`/`, front page) | Nested blocks: group, columns, heading, paragraph, buttons, image with a caption |
| Our bread (`/our-bread/`) | Media and text, a nested list, a quote |
| Winter menu | Draft page |
| Opening hours | Reusable block, used on both published pages |
| Header, footer, navigation, styles | The site owner's changes to Twenty Twenty-Five, stored as the site editor stores them. Its other templates are untouched |
| Cardamom buns are back | Post |

The old, new and block sites also have the same special items, from `wpn_special_items()` in `scripts/content/lib.php`:

| Content | What it covers |
| --- | --- |
| Summer hours, How to slice rye | A scheduled post (for the year 2036) and a pending post |
| Staff notes | A private page |
| Our "best" suppliers | A sticky post with a password, two numbered pages, an excerpt, a featured image, a nested category, two tags, its own author, and characters that are easily damaged |
| Allergies | A page below another page |
| The old oven | A post whose author and featured image no longer exist |
| Burnt loaf | A post in the trash |

### Feature site

`./setup.sh features` starts this site alone. Its content comes from `scripts/content/create-feature-content.php` and the files in `scripts/content/features/`:

| Page | What it covers |
| --- | --- |
| Home (`/`), Services, Contact | Features mixed the way a small business site does |
| `/features-text/` | Headings, text, buttons, alerts, dividers, text on a path, HTML, a shortcode |
| `/features-media/` | Images, galleries, carousels, video, audio, maps, icons |
| `/features-interactive/` | Tabs, accordions, toggles, tabs inside tabs, counters, progress bars, ratings, testimonials |
| `/features-layout/` | Rows, wrapping, order, grid, sections, columns, settings per screen size |
| `/features-styling/` | Backgrounds, borders, shadows, shapes, hover styles, animations, site colors and fonts |
| `/features-wordpress-widgets/` | WordPress's own widgets inside Elementor |
| `/features-elementor-4-elements/` | Every free Elementor 4 element, except the two on the design page: `e-div-block` and `e-component` |
| `/features-elementor-4-design/` | Classes, variables, a component with overrides, hover and focus styles, screen sizes, interactions |
| `/features-link-page/` | Link page, chat button and floating bar |
| `features-draft`, `features-private` | A draft and a private page. Each has a made-up word, "Quillberry" and "marrowgrain", that visitors must never find |

The script stops if a free widget or element isn't used on any page and has no reason in `WPN_UNUSED_WIDGETS`. It also stops at settings that Elementor doesn't have, and at options, switches, animations, units and site colors or fonts that it doesn't offer, because Elementor saves those and then ignores them. It doesn't check free values, such as text and links, or settings inside WordPress's own widgets.

- **Not covered:** Elementor Pro, add-on plugins, custom CSS and content from older Elementor versions.
- **Needs the internet:** maps, YouTube, SoundCloud and Google Fonts.
- **Changes by itself:** the calendar shows the current month, and counters, carousels, videos and animations move. Allow for that when comparing screenshots.
- **Fixed dates:** WordPress's own first post and comment get the date 25 December 2026, so they look the same after every new setup.
- **Video:** `media/warm-oven.webm` is a color gradient that we generated with FFmpeg's `gradients` filter.
- **Font Awesome stars:** the "Crust" rating shows no stars. Elementor doesn't load their font on that page.

## Use

Needs Docker with Compose. Run from this folder:

```bash
./setup.sh                 # start the old, new and block sites, install everything, create content (safe to rerun)
./setup.sh features        # the same, only for the sites you name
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

## Check the plugin's export

```bash
./check-export.sh        # the old, new and block sites, or only the ones you name
```

It exports each site with the plugin, and compares the package with the database. It also runs the package checker from `format/`, which needs Node.js 26. The sites aren't changed. What the plugin doesn't export yet is listed at the top of the script, with the ticket that adds it.

## Saved Elementor data

`elementor-data/` holds the data of the old and new sites as JSON, so other work can use it without Docker. After changing the test content, run both commands from the same worktree, because the sites hold the content of the last `setup.sh` run:

```bash
./setup.sh
./save-elementor-data.sh   # replaces elementor-data/, only reads from the sites
```

| File | Contents |
| --- | --- |
| `<old or new>/pages/<slug>.json` | One page, including drafts: ID, slug, title, status, whether it is the front page, and its stored `_elementor_data` as `elements` |
| `<old or new>/site.json` | `kit_settings` (global colors, fonts and breakpoints, as stored), `global_variables` by ID, and `images` with the alt text and size URLs that Elementor 4 pages leave out |

- Elementor stores only settings that were changed. Its defaults, such as container width, padding and the gap between widgets, aren't in the files.
- `viewport_md` and `viewport_lg` are the smallest tablet and desktop widths, so mobile ends at 767 px and tablet at 1024 px.
- Pages without Elementor data are left out. The image files aren't saved, only their URLs.
- Saving twice gives identical files. After `docker compose down -v`, the global variables get new random IDs, so the files change.
- Image URLs contain the site's port. Save from the default ports, not from a worktree's separate set of sites.
- The script stops with an error, and keeps the previous files, if a site isn't running, a page's data is invalid, or a site has Elementor global classes, which it doesn't save yet.

## Security

These sites are for your own computer only. Ports bind to `127.0.0.1`, and the default passwords are throwaway values written into `compose.yaml`. To change them, copy `.env.example` to `.env`. Database passwords only change on a fresh database volume (`docker compose down -v`).

## Not covered

No official WordPress image pairs WordPress 6.8 with PHP 7.4, the oldest PHP the plugin supports. The checks in `plugin/` cover PHP 7.4 instead.
