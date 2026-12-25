# wp-nextinator

**WordPress site goes in. Next.js app comes out.**

wp-nextinator is an open source tool for moving a WordPress site to Next.js without rebuilding every page by hand. Your Elementor pages and WordPress blocks become React components, your content moves into [Payload](https://payloadcms.com), and your WordPress site gets to enjoy a well-earned retirement.

Yes, the name sounds like something a cartoon villain would unveil from a balcony. We promise to use it only for good.

> [!WARNING]
> **You can't convert a site with this yet.** We have a working prototype, three test sites and a lot of enthusiasm. The export plugin and the converter are still being built, so please don't cancel your WordPress hosting.

## How it will work

1. **Export.** Install a WordPress plugin and download your site as one package: pages, posts, drafts, images, menus, design settings and old URLs.
2. **Convert.** Run one command on your computer to turn that package into a Next.js project.
3. **Review.** Read a report of everything that didn't convert neatly. Anything the tool doesn't recognize is kept as HTML and listed, because content shouldn't vanish without at least leaving a note.
4. **Edit.** Update your content in Payload, which runs inside the new app.
5. **Deploy.** Host it anywhere that runs Next.js and Payload. An optional AWS template is planned.

There's no AI in the conversion, just rules. The same export gives you the same app every time, even on a Monday.

## Does it actually work?

The prototype does, on the pages we've tried. It converted the Elementor pages of a bakery that doesn't exist, and **at most 0.63% of the pixels differed** from the originals.

Think you can spot them? Compare the [menu page](docs/research/page-comparison/new-our-menu-1280.png) or the [visit page](docs/research/page-comparison/new-visit-us-1280.png), or read the [full comparison](docs/research/page-comparison.md).

Before anyone pops the champagne: we made those pages ourselves, and built the prototype for exactly those pages. It also skips headers, footers and posts. Real websites, with their nine years of "temporary" changes, will be a tougher test.

## What the first version will cover

| Coming along | Staying behind for now |
| --- | --- |
| Elementor's own widgets, in both its older and newer data formats | Widgets from Elementor add-on plugins (kept as HTML) |
| Standard WordPress blocks | WPBakery, Divi and other page builders (kept as HTML) |
| Headers and footers made in Elementor or a block theme | Classic PHP themes (kept as HTML) |
| Posts, pages, categories, tags and authors | Forms, popups and dynamic post lists (listed in the report) |
| Images, menus and drafts | WooCommerce and memberships |
| Redirects, SEO titles and descriptions | Multisite |

**Planned versions:** WordPress 6.8+, PHP 7.4+ and Elementor 3.35+. Elementor Pro is on the list too, but we haven't tested it yet. The new app will use Node.js 26, Next.js 16.5, React 19 and Payload 3.

## Try the prototype

You need Git and Docker, plus a terminal that runs Bash. On Windows, use WSL.

```bash
git clone https://github.com/irvinlee/wp-nextinator.git
cd wp-nextinator/prototype
../dev/node.sh pnpm install
../dev/node.sh pnpm build
PORT=3000 ../dev/node.sh pnpm start
```

Then open http://localhost:3000 and browse the menu of a bakery that will never take your order.

To see the WordPress originals, follow the [test site instructions](dev/test-sites/README.md). The [prototype's README](prototype/README.md) explains how the conversion works and how to edit a page in Payload.

## What's in the box

| Folder | What it does |
| --- | --- |
| [`plugin/`](plugin) | The WordPress export plugin. So far it installs, activates and does nothing, very politely |
| [`format/`](format) | The export format shared by the plugin and the converter. An empty box with a nice label |
| [`converter/`](converter) | The command that will do the heavy lifting. Still stretching |
| [`components/`](components) | The React components that will go into your new app. Also on their way |
| [`prototype/`](prototype) | The experiment that proved this isn't a completely silly idea |
| [`dev/`](dev) | Test sites and development tools |
| [`docs/`](docs) | Research and decisions, with fewer jokes |

## The road ahead

1. **Prove the idea.** Almost there.
2. **Export** a WordPress site.
3. **Convert** it to Next.js.
4. **Deploy** it to AWS.
5. **Release** it to the public.
6. **Support more sites,** starting with WPBakery and Divi.

There are no dates, because we'd only have to apologize for them later.

## Want to help?

Yes, please! [Open an issue](https://github.com/irvinlee/wp-nextinator/issues) to share an idea, ask a question or describe the WordPress site that haunts you. Knowing which widgets real sites use is especially helpful.

This repository is public, so please leave out client names, passwords and real site exports.

If you'd like to write code, start with [AGENTS.md](AGENTS.md). It covers the project's rules and commands for humans and coding agents alike.

## License

- **The WordPress plugin** (`plugin/`) is [GPL-2.0-or-later](plugin/LICENSE), like WordPress itself.
- **Everything else** is [MIT](LICENSE).

wp-nextinator is an independent project. It isn't affiliated with or endorsed by WordPress, Elementor, Payload or Vercel, the makers of Next.js. They have their own balconies.
