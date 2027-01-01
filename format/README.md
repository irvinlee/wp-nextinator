# Export format

The WordPress plugin writes an export package, and the converter reads it. This folder describes what is in one. It is all that the two share.

|                  |                                                                                |
| ---------------- | ------------------------------------------------------------------------------ |
| `schema/v1.json` | JSON Schema for every JSON file in a package, with a description of each field |
| `sample/`        | A small, correct package of a made-up site. It uses every kind of file         |
| `src/`           | The package checker                                                            |

## Check a package

Unpack it first. From the root of the repository:

```bash
pnpm check-package format/sample
```

It checks every JSON file against the schema. It also checks that everything the package refers to is in it, that nothing is left over, that the counts are right, and the rules below that compare items or files. Each problem names the file, the field and what is wrong. The exit code is 0 for a correct package, 1 for a package with problems and 2 for wrong use.

It doesn't open zip files or limit their size. WPN-109 adds that to the converter.

## What a package holds

Posts, media and other things that a site can have thousands of get one file each. The plugin can then write them in small steps. The file name is the WordPress ID.

| File                            | Definition in the schema | Contents                                                                   |
| ------------------------------- | ------------------------ | -------------------------------------------------------------------------- |
| `manifest.json`                 | `manifest`               | Format version, WordPress, PHP, theme and plugin versions, and item counts |
| `site.json`                     | `site`                   | Title, language, time zone, home page, logo                                |
| `archives.json`                 | `archives`               | Addresses of the post list and date archives                               |
| `problems.json`                 | `problems`               | What the plugin couldn't export                                            |
| `assets.json`                   | `assets`                 | Where to find each picture and font that saved pages load                  |
| `elementor.json`                | `elementor`              | Elementor's site-wide design. Only on sites with Elementor                 |
| `block-theme.json`              | `block-theme`            | Styles, templates and navigation. Only on sites with a block theme         |
| `posts/<id>.json`               | `post`                   | A post                                                                     |
| `pages/<id>.json`               | `page`                   | A page                                                                     |
| `categories/<id>.json`          | `category`               | A category                                                                 |
| `tags/<id>.json`                | `tag`                    | A tag                                                                      |
| `authors/<id>.json`             | `author`                 | An author, without email or login name                                     |
| `media/<id>.json`               | `media`                  | Details of a media file                                                    |
| `menus/<id>.json`               | `menu`                   | A classic menu                                                             |
| `elementor-templates/<id>.json` | `elementor-template`     | A header, footer, popup, component or other template                       |
| `reusable-blocks/<id>.json`     | `reusable-block`         | A block that several pages share                                           |
| `files/<id>.<extension>`        |                          | An original upload                                                         |
| `saved/pages/`                  |                          | HTML between header and footer, one file for each numbered page            |
| `saved/parts/`                  |                          | HTML of headers and footers                                                |
| `saved/styles/`                 |                          | CSS                                                                        |
| `saved/assets/`                 |                          | Resized pictures, fonts and other files that saved pages load              |

## Rules

- **Every field is always there.** `null`, an empty text or an empty list means that WordPress has nothing for it.
- **Every reference works.** If WordPress points to something that is gone, the field is `null`, and `problems.json` says so. A lost upload, a page that couldn't be saved and a published item without an address are also listed there. IDs inside block, Elementor and HTML content aren't checked, because that content is stored unchanged.
- **Stored content stays unchanged, except for secrets.** Blocks, Elementor data and saved HTML keep their old addresses. `assets.json` and the `url` of each media item say which file belongs to an address.
- **Each public address is with its item,** in `path`. Only the post list and date archives have none, so they are in `archives.json`. If a page shows the post list, its address is in both places. Otherwise, no two items have the same address: if they do in WordPress, only the item that visitors see there keeps it.
- **Secrets are never exported.** API keys, passwords, tokens and webhook addresses in settings or content are replaced with an empty text, and `problems.json` has a `secret-removed` problem for each. The checker can't recognize every secret, so the plugin has to.
- **Old addresses are in `oldPaths`,** if WordPress itself redirects them. Redirects made in a plugin aren't exported, and `problems.json` says how many there are.
- **Items that visitors can't open have no `path`.** That covers drafts and scheduled, pending and private items. Password-protected items do have one, and are marked. Their content is in the package, so the converter must protect it again. Items in the trash aren't exported.
- **The `seo` fields hold the finished result.** Placeholders of SEO plugins are already filled in, and `noindex` includes the setting for the whole site.
- **File names in a package are made by the plugin,** from lowercase letters, digits and hyphens. Each name starts with a number, such as an ID. An upload's own name could clash or be invalid on another system, so it appears only in `url`.
- **JSON is nested at most 512 levels deep,** which is PHP's own limit.

Comments, custom post types and custom fields aren't in version 1. Posts and pages have a `commentCount`, and `problems.json` lists custom post types and taxonomies.

## When the version changes

`formatVersion` in `manifest.json` is a whole number. After the first release, **every change to the schema gets a new number and a new schema file**, even a new field. An older converter then says that it can't read the package, and doesn't skip a field that it doesn't know.

Until the first release, version 1 can still change.
