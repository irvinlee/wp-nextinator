# Prototype

**This is a throwaway test, not the product.** It answers one question: can Elementor pages, converted by fixed rules from their saved data, look close enough to the originals? A second test asks whether a converted page can be edited in Payload. Nothing here has to be reused. The real converter will live in `converter/` and `components/`.

It reads the saved test pages in `dev/test-sites/elementor-data/`, in Elementor's older and newer (4.0+) formats, and turns them into static Next.js pages.

## Run it

Needs Node.js 26 and pnpm, or Docker with `../dev/node.sh` in front of each command:

```bash
cd prototype
../dev/node.sh pnpm install
../dev/node.sh pnpm generate                 # write src/generated/ from the saved data
../dev/node.sh pnpm build
PORT=3000 ../dev/node.sh pnpm start          # http://localhost:3000
```

`pnpm test`, `pnpm typecheck` and `pnpm lint` check the code. `/` lists the pages:

| Prototype | Original |
| --- | --- |
| `/old/`, `/old/our-menu/` | http://localhost:8081/, http://localhost:8081/our-menu/ |
| `/new/`, `/new/our-menu/`, `/new/visit-us/`, `/new/catering/` | the same paths on http://localhost:8082 |

The images are already in `public/images/`. After the test content changes, copy them again while the test sites run. With Docker Desktop:

```bash
../dev/node.sh env WORDPRESS_HOST=host.docker.internal pnpm copy-images
```

With Node.js 26 and pnpm installed, `pnpm copy-images` is enough.

## Edit a page in Payload

`/new/our-menu/` and `/new/catering/` can also be loaded into Payload, a content management system that runs inside the app. The other pages, and `pnpm build`, don't need this.

1. Copy `.env.example` to `.env` and replace both values.
2. Load the pages. This also creates the database and the user `editor@example.com`:

   ```bash
   ../dev/node.sh pnpm load-pages
   ```

3. Start the app after `pnpm build`, then edit at http://localhost:3000/admin/. The edited pages are `/edited/our-menu/`, `/edited/catering/` and `/edited/formatted-text/`, and show each change as soon as it is saved. The last one is made up, in `test/formatted-text.ts`, because no converted page has text with much formatting.

`pnpm load-pages` **deletes every edit, upload and user** and starts again from the converted pages. The database and uploads are in `data/`, which git ignores. After changing the fields in `src/payload/`, delete `data/`, run `pnpm payload generate:types`, and load the pages again.

`src/payload/to-payload.ts` turns the page structure into Payload's fields, and `from-payload.ts` turns it back for the same components. Styles are stored with each part and hidden from the editor. The results are in [docs/research/payload-editing.md](../docs/research/payload-editing.md).

## How it works

1. `src/convert/` reads each element with the reader for its own format, `older-format.ts` or `newer-format.ts`. Both return the same page structure, described in `src/page-format.ts`. Elementor's defaults, which aren't in the saved data, are filled in here. Default texts are in English and go in the list below, because Elementor shows them in the site's language.
2. `pnpm generate` writes the pages, the CSS variables, the font list and `src/generated/not-converted.md`. That file lists every widget, setting, shortcode, link and image that was not converted, with its page.
3. `src/components/` shows the page structure. The components know nothing about Elementor.

Site-wide colors, fonts and Elementor 4 variables are CSS variables in `src/generated/theme.css`. Each variable recolors everything that uses it, but the test site stores the same brown both as a site color and as an Elementor 4 variable, so those change separately, as they do in Elementor.

For a widget without a component, only the saved settings are available, not the HTML that Elementor shows. The page gets what looks like text, a link or an image in those settings, as cleaned HTML without the widget's look. This is a guess from the setting's name and value, so icons, options and short values under unusual names can be missing from the page. All of the widget's settings go in the list.

## Comparing with the originals

- **Header, footer and page title are left out.** They come from the WordPress theme, not from Elementor's data. Compare only the `.elementor` area of the original, which starts 152 px down at 1280 px wide. At 390 px it starts at 198 px on the old site and 246 px on the new one.
- **Drafts have no page.** They are converted and tested, but they appear only in `not-converted.md`, and their address returns 404.
- **The result covers Elementor's defaults plus a small set of settings.** No saved page uses the older divider, or these older-format settings: margins, borders, corner radius, background images, custom font size, weight or line height, and hover styles. How they look next to the original was never compared.
- **Text styles from the theme**, such as the space under paragraphs and the link color, aren't in the data either. `src/app/(site)/base.css` and the caption style in `blocks.module.css` hold values read from the browser's computed styles on the test sites, only for what those pages show. The match holds only for that theme, Hello Elementor, and only while Elementor's Theme Style settings are unused.
- **Tablet and mobile settings are proven only by made-up fixtures** in `test/`. The saved pages contain none, so comparing pages can't show whether they work.
- **Widgets kept as HTML are also proven only by a fixture.** Every widget on the test pages has a component.

## Licenses

The fonts, Lato and Playfair Display, come from the `@fontsource` packages under the SIL Open Font License 1.1 and are served from this app. The check mark in the icon list was drawn for this project.
