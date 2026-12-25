# Converted pages compared with the originals

Made on 25 December 2026 for WPN-11, as evidence for the WPN-12 decision. It compares the WordPress test pages with [our prototype](../../prototype/README.md) and with [FocusReactive's result](focusreactive-results.md).

## Summary

**Both look almost identical to the originals, so looks don't set the two apart.** On these pages, no text or image is missing, no text or image moved by more than 1 pixel, and all fonts, text sizes and text colors are the same.

They differ in other ways:

| | Our prototype | FocusReactive |
| --- | --- | --- |
| **Visual match** | At most 0.63% of pixels differ | At most 0.45% |
| **Pages converted** | The Elementor pages only | All 9 public pages, with header and footer |
| **Missing content** | Header, footer, sample page and posts | Category pages |
| **Drafts** | The draft page is read and listed. The draft post is neither | Both missing, not mentioned in its report |
| **Search engines** | Placeholder titles, no canonical links or sitemap. Search engines are blocked on purpose | Empty titles, no canonical links or sitemap |
| **Pages editable in Payload** | 2 of 6, as a separate test | All 9 |
| **Changes in Payload** | Show at once, on pages built at every visit | Show only after another build |
| **New sections in Payload** | Look broken, because they have no styling | Look right |
| **Manual work** | None for these pages, but each new widget type must be programmed first | One approval |
| **Running cost** | None per site, but we must build and maintain a reader for every widget | 12 to 18 US dollars and 27 minutes for 9 small pages |
| **Repeatable** | Yes, the same input gives identical files | Looks nearly the same, but the code and sections differ. See [the second run](focusreactive-results.md#second-run) |

**We made the test pages ourselves, and built the prototype for exactly these pages.** Real sites may give worse results for both. The prototype has more to lose, because it knows only a few widgets and settings.

## What this means for the decision

- **The strongest case against building our own:** for 12 to 18 US dollars and 27 minutes, an existing tool with an MIT license converted the whole public site, including parts we haven't started. It matched the original as closely as a prototype built for these exact pages. One of its gaps, pages that don't update, was [quick to fix](focusreactive-fixes.md). We didn't try to fix the empty titles. We could use or improve it instead.
- **A close visual match isn't enough to stand out.** FocusReactive already has it for a whole small site, though the result isn't ready to publish.
- **What could set us apart:**
  - Repeatable results without AI cost. The prototype shows this on a small scale.
  - Content that only a plugin inside WordPress can see, such as drafts. We haven't built the plugin, so this is unproven.
  - A complete list of what wasn't converted. The prototype's list covers only the Elementor pages. It doesn't mention the posts, the sample page, the header or the footer.
- **What we should learn from them:** section types with their own design make editing simpler and keep new sections looking right.

## Differences

**Major:** content is missing, the layout is broken, or something doesn't work. **Minor:** a small difference that most visitors won't notice. The same rules apply to both. Drafts aren't rated, because visitors can't see them.

### Our prototype

| Page | Screen | Difference | Rating |
| --- | --- | --- | --- |
| All | Both | No header, footer or WordPress page title. The prototype leaves them out on purpose | Major |
| Whole site | Both | The sample page and all 4 public posts are missing | Major |
| All | Both | Placeholder page titles such as "Our menu (new site)", and no canonical link. No sitemap | Major |
| Our menu, both sites | Both | The "Cardamom buns" link leads to a missing page, because posts aren't converted | Major |
| Our story, both sites | 390 | Everything from the image down sits up to 1 pixel lower (0.63% of pixels) | Minor |
| Our story, both sites | 390 | Screen readers hear all tab names before the open tab's text. In the original, the text follows its own tab | Minor |
| Catering | 1280 | The content is 0.2 pixels taller, which adds one row of pixels (0.16%) | Minor |

### FocusReactive

| Page | Screen | Difference | Rating |
| --- | --- | --- | --- |
| All | Both | Empty page titles, and no canonical link. No sitemap | Major |
| All | Both | The "News" menu link leads to a missing page | Major |
| Hello world | Both | The comment form does nothing | Major |
| Sample page | Both | The "your dashboard" link leads to a missing page | Major |
| All | Both | No "Skip to content" link | Minor |
| Our story | 1280 | Up to 1 pixel off in places (0.45%) | Minor |
| Our menu | 1280 | Up to 1 pixel off in places (0.28%) | Minor |
| Hello world | 390 | Parts of the comment form are up to 1 pixel off (0.26%) | Minor |
| Pages with images | Both | Images have no set size or smaller versions, so the page could jump while loading. We didn't measure it | Minor |

In both versions, tabs switch as in the originals by mouse and keyboard on both screens. FocusReactive's phone menu opens too.

## Pixels that differ

Only the Elementor content is compared, because the prototype has no header or footer. A pixel counts as different when a color channel is off by more than 32 out of 255.

| Page | Prototype, 1280 | Prototype, 390 | FocusReactive, 1280 | FocusReactive, 390 |
| --- | --- | --- | --- | --- |
| Our story, new site | 0.001% | 0.631% | 0.447% | 0.017% |
| Our menu, new site | 0.021% | 0.027% | 0.277% | 0.011% |
| Visit us | 0.018% | 0.006% | 0.000% | 0.017% |
| Catering | 0.158% | 0.005% | 0.000% | 0.015% |
| Our story, old site | 0.001% | 0.631% | not run | not run |
| Our menu, old site | 0.021% | 0.027% | not run | not run |

FocusReactive's whole pages, with header and footer, differ by at most 0.35% on all 9 pages.

## Side by side

| Page | Desktop | Phone |
| --- | --- | --- |
| Our story, new site | [1280](page-comparison/new-our-story-1280.png) | [390](page-comparison/new-our-story-390.png) |
| Our menu, new site | [1280](page-comparison/new-our-menu-1280.png) | [390](page-comparison/new-our-menu-390.png) |
| Visit us | [1280](page-comparison/new-visit-us-1280.png) | [390](page-comparison/new-visit-us-390.png) |
| Catering | [1280](page-comparison/new-catering-1280.png) | [390](page-comparison/new-catering-390.png) |
| Our story, old site | [1280](page-comparison/old-our-story-1280.png) | [390](page-comparison/old-our-story-390.png) |
| Our menu, old site | [1280](page-comparison/old-our-menu-1280.png) | [390](page-comparison/old-our-menu-390.png) |
| Whole menu page, original and FocusReactive | [1280](page-comparison/whole-our-menu-1280.png) | [390](page-comparison/whole-our-menu-390.png) |

## Repeat it

`dev/compare/compare.sh` makes every screenshot and measurement. The script lists the servers it needs. The images here are copies of its `side-by-side/` output.

FocusReactive's project isn't in this repository, and running the tool again may give different pages. If one heading suddenly looks different, run the script again: the originals load their fonts from Google, and once a font came too late.

## Limits

- One browser (Chromium) and one theme.
- The tables cover two widths. Thirteen more, from 360 to 1920, were checked once, with at most 0.9% (ours) and 1.2% (theirs) of pixels different and nothing missing.
- FocusReactive's results here are from its first run, on the new site only. [A later run](focusreactive-feature-site.md) used the feature site.
- We compared our own work with a competitor's. The same script and rules were used for both.
