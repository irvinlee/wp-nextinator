# FocusReactive's migration tool on our test site

Run on 24 December 2026 and checked on 25 December, for WPN-8. The tool converts a public WordPress site into a Next.js and Payload project, with Claude Code doing much of the work.

- **Tool:** [wordpress-to-payload-migration](https://github.com/focusreactive/wordpress-to-payload-migration), commit `888122eb84071c7561f667f29462e912bd9bfa4a`, MIT license, on Node.js 26.15.1
- **Site:** the new test site (http://localhost:8082), with 9 public pages in both Elementor formats
- **Output:** Next.js 16.2.7 and Payload 3.86.0. It is kept outside this repository

## Result

**It worked in one run, and the pages look almost identical to the originals.** It also converted the header, the footer, the blog posts and the sample page.

The project isn't ready to publish, though:

- changes made in Payload don't show on the site until it is built again
- every page title is empty
- the drafts are missing
- one menu link is broken, and the comment form does nothing

## How each part went

| | Result |
| --- | --- |
| **Visual match** | At most 0.45% of pixels differ on the four Elementor pages. See [the page comparison](page-comparison.md) |
| **Missing content** | No visible text or image is missing on any of the 9 pages. The hidden "Skip to content" link for keyboard and screen reader users is gone |
| **Drafts** | The draft page and draft post are missing, and its final report doesn't mention them. The tool sees only public pages |
| **Manual work** | One approval of the project settings. After that it ran by itself |
| **Time** | 27 minutes |
| **Running cost** | About 18 US dollars at API prices, as recorded by Claude Code: 12 for Opus 5.6 and 6 for Sonnet 5.6. A subscription covers it differently |

## Editing the result in Payload

Tested in a copy, by saving changes through Payload's API.

- **Saved changes don't appear until the project is built again**, because nothing refreshes the finished pages. This also affects the header, and a deleted page stays public. A new page appears at once, but later changes to it don't. The build takes about 30 seconds.
- **New sections look right.** Each kind of section is a block with its own design, so a new one has the correct colors, fonts and buttons. We tried 9 of its 10 kinds. [Our Payload trial](payload-editing.md) had unstyled new sections.
- **Pages are simple to edit.** "Our menu" is a list of three blocks with named fields, without nesting. The cost is that owners can only use the section designs that the tool made for this site.
- **Text in tabs is plain.** It can't have links or bold text.
- **Titles come from the address.** The front page is called "Home" in Payload instead of "Our story", and "Hello world!" lost its exclamation mark.

## Other problems

| Problem | Where |
| --- | --- |
| Page titles, canonical links and the sitemap are missing, which hurts search results | All pages |
| "News" leads to a page that doesn't exist, because category pages aren't converted | Header, all pages |
| "your dashboard" leads to a missing page, because it points to the WordPress admin | Sample page |
| The comment form can be filled in, but sends nothing and shows no message | Hello world |
| Posts became ordinary pages, because their addresses share no prefix | 4 posts |
| Its own lint check fails with one error | Header component |

The tool reported most of these itself. It didn't report the drafts or the need to build again after an edit.

It also listed five bugs in itself that it worked around. For example, its browsers need Google Chrome, which wasn't installed.

## Limits of this test

- **One run.** Claude writes the components, so another run could give different code and a different result. We didn't repeat it.
- **A small site with made-up content**, one theme and few widgets. Real sites may give worse results and cost more.
- The Claude Code session ran in auto mode, so it asked for fewer approvals than normal permission mode would.
- Editing was tested through the API, not by a person in the admin screen.
