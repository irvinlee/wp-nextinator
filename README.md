# BEHOLD! The wp-nextinator!

*(dramatic lightning, a thunderclap, a smoke machine that I am still paying off)*

Ah, a visitor! What an unexpected surprise. And by unexpected, I mean I left the repository public. Sit down! Don't mind the metal clamps on the chair, they're mostly decorative.

You see, it all started with a WordPress site. **My** WordPress site. I gave it everything! Themes! Plugins! A slider that nobody asked for! And how did it repay me? With updates. Every. Single. Morning. "Seventeen plugins need your attention," it said. You know who else needed attention? ME! On my BIRTHDAY!

So I built an *-inator*. With one zap, it takes a WordPress site and turns it into a **Next.js app**! Elementor pages and WordPress blocks become React components! The content moves into [Payload](https://payloadcms.com)! And soon, every WordPress site in the entire **TRI-SITE AREA** will be a Next.js app! Mwahahaha!

...With the owner's permission, obviously. It's open source. I'm evil, not *rude*.

> [!WARNING]
> **You can't convert a site with this yet.** Yes, yes, I did the whole speech and the inator isn't finished. We have a working prototype and four test sites. The export plugin and the converter are still being built, so don't cancel your WordPress hosting. That's not a scheme, that's just good advice.

## The scheme, in five diabolical steps

Normally I'd explain my entire plan while you're trapped in something. But fine, here's a list:

1. **Export.** You install a WordPress plugin and download your site as one package: pages, posts, drafts, images, menus, design settings and old URLs. All of it! Even the drafts! *Especially* the drafts!
2. **Convert.** You run one command on your computer, and ZAP! The package becomes a Next.js project. There's no actual zap. I wanted a zap. They told me terminals don't do that.
3. **Review.** You read a report of everything that didn't convert neatly. Anything the inator doesn't recognize is kept as HTML and listed, because I know what it feels like to be left behind without so much as a note.
4. **Edit.** You update your content in Payload, which runs inside the new app.
5. **Deploy.** You host it anywhere that runs Next.js and Payload. An optional AWS template is planned, because every evil scheme needs a cloud. For the lightning!

And there's no AI in the conversion. Just rules! The same export gives you the same app every single time. Do you have any idea how rare that is for one of my inventions?

## "But does it actually work?"

Oh, *that's* nice. I show you my life's work and you want *evidence*.

Well, HA! I have some! I tested the prototype on the Elementor pages of a bakery that doesn't exist, and **at most 0.63% of the pixels differed** from the originals. Go ahead, squint at the [menu page](docs/research/page-comparison/new-our-menu-1280.png)! Squint at the [visit page](docs/research/page-comparison/new-visit-us-1280.png)! Read the [full comparison](docs/research/page-comparison.md), if you're one of those people who reads things!

Now, a *tiny* detail, hardly worth mentioning: we made those pages ourselves, and built the prototype for exactly those pages. Also, it skips headers, footers and posts. And it has never met a real website, with nine years of "temporary" changes. But other than that? FLAWLESS.

## What the first version will zap

| In range of the inator | Out of range (curses!) |
| --- | --- |
| Elementor's own widgets, in both its older and newer data formats | Widgets from Elementor add-on plugins (kept as HTML) |
| Standard WordPress blocks | WPBakery, Divi and other page builders (kept as HTML) |
| Headers and footers made in Elementor or a block theme | Classic PHP themes (kept as HTML) |
| Posts, pages, categories, tags and authors | Forms, popups and dynamic post lists (listed in the report) |
| Images, menus and drafts | WooCommerce and memberships |
| Redirects, SEO titles and descriptions | Multisite |

**Planned versions:** WordPress 6.8+, PHP 7.4+ and Elementor 3.35+. Elementor Pro is on the list too, but we haven't tested it yet, because it costs money and I spent mine on the smoke machine. The new app will use Node.js 26, Next.js 16.5, React 19 and Payload 3.

## Operate the prototype yourself

You need Git and Docker, plus a terminal that runs Bash. On Windows, use WSL. Safety goggles are optional, but they really complete the look.

```bash
git clone https://github.com/irvinlee/wp-nextinator.git
cd wp-nextinator/prototype
../dev/node.sh pnpm install
../dev/node.sh pnpm build
PORT=3000 ../dev/node.sh pnpm start
```

Then open http://localhost:3000 and gaze upon the menu of a bakery that will never, ever sell you a bun. Now *that's* evil.

To see the WordPress originals, follow the [test site instructions](dev/test-sites/README.md). The [prototype's README](prototype/README.md) explains how the conversion works and how to edit a page in Payload. It has no monologues. I offered.

## A tour of the lair

| Folder | What's in there |
| --- | --- |
| [`plugin/`](plugin) | The WordPress export plugin. It installs, it activates, and then it does NOTHING. For now! |
| [`format/`](format) | The export format shared by the plugin and the converter. It *was* an ominous empty box. Now it's an ominous box with a [label](format/README.md) |
| [`converter/`](converter) | The inator itself! Well, the spot on the floor where the inator will go |
| [`components/`](components) | React components for your new app. On their way. I'm told evil takes time |
| [`prototype/`](prototype) | The one that works! On the pages it was built for! I'm so proud I could cry |
| [`dev/`](dev) | Test sites and development tools |
| [`docs/`](docs) | Research and decisions, written by someone much calmer than me |

You'll notice there's no self-destruct button. I always put in a self-destruct button. This time I've *learned*.

## My timeline for total Tri-Site domination

1. **Prove the idea.** Almost there!
2. **Export** a WordPress site.
3. **Convert** it to Next.js.
4. **Deploy** it to AWS.
5. **Release** it to the public. MWAHAHAHA! Sorry. Go on.
6. **Support more sites,** starting with WPBakery and Divi.

There are no dates. Whenever I announce a date, somebody in a small hat crashes through my wall.

## Henchpeople wanted

You want to help? Really? Nobody ever wants to... no, no, I'm fine, there's just some smoke in my eye.

[Open an issue](https://github.com/irvinlee/wp-nextinator/issues) to share an idea, ask a question or tell me about the WordPress site that ruined *your* childhood. Knowing which widgets real sites use is especially helpful.

This repository is public, so please leave out client names, passwords and real site exports. Even I have standards.

If you'd like to write code, start with [AGENTS.md](AGENTS.md). It covers the project's rules and commands for humans and coding agents alike.

## The fine print

(Yes, evil has licenses. You wouldn't *believe* the paperwork.)

- **The WordPress plugin** (`plugin/`) is [GPL-2.0-or-later](plugin/LICENSE), like WordPress itself.
- **Everything else** is [MIT](LICENSE).

wp-nextinator is an independent project. It isn't affiliated with or endorsed by WordPress, Elementor, Payload or Vercel, the makers of Next.js. This README is an affectionate tribute to a certain cartoon inventor and isn't connected to his show or its owners either.

And if this all goes horribly wrong, you know whose fault it is. **CURSE YOU, SEVENTEEN PENDING PLUGIN UPDATES!**
