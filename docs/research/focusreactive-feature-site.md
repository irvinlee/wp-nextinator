# FocusReactive's migration tool on the feature site

Run on 25 December 2026, for WPN-71. The feature site has 12 made-up pages that use 88 of the 98 widgets and elements in the free Elementor plugin. [The earlier runs](focusreactive-results.md) used a small site with few widgets.

Same tool version, model and mode as those runs. It finished in 59 minutes and cost 14.05 US dollars at API prices.

## Result

**It converted all 17 public pages, and no widget is missing.** The pages look almost the same, and nearly everything interactive works. The remaining problems are mostly things to fix once for every site.

| Screen | Pixels that differ on whole pages |
| --- | --- |
| **Desktop, 1280 px** | At most 1.8% |
| **Phone, 390 px** | At most 4.2%, except 8.8% on "Elementor 4 elements", where shorter accordion titles move everything below them up |

### How the pixels were measured

An adapted copy of `dev/compare/compare.mjs` compared whole pages, with header and footer. A pixel counts as different when a color channel is off by more than 32 out of 255. Before each screenshot, it scrolled through the page, waited two seconds for animations, set videos to their first frame and hid embedded maps and players. Carousels kept moving. The original and the converted page were captured at the same time, so the calendar showed the same month.

| Page | 1280 px | 390 px |
| --- | --- | --- |
| Home | 0.681% | 0.663% |
| Services | 1.201% | 1.412% |
| Contact | 0.361% | 0.716% |
| Text | 1.834% | 4.248% |
| Media | 0.765% | 3.636% |
| Interactive | 0.142% | 1.214% |
| Layout | 0.000% | 2.555% |
| Styling | 1.313% | 2.220% |
| WordPress widgets | 1.021% | 1.185% |
| Elementor 4 elements | 0.098% | 8.769% |
| Elementor 4 design | 0.469% | 0.342% |
| Link page | 0.005% | 0.075% |
| Sample page | 0.000% | 1.125% |
| Hello world | 0.238% | 1.407% |
| A new oven | 0.000% | 2.333% |
| How to slice rye | 0.000% | 3.276% |
| Spring opening hours | 0.000% | 4.114% |

The adapted script isn't in the repository. WPN-147 adds the feature site to ours.

## Feature by feature

| Result | Features |
| --- | --- |
| **Works** | Text, headings, buttons, images, icons, layout, grids, backgrounds, shapes, borders, progress bars, testimonials, text on a path, WordPress widgets that show text or images, tabs, tabs inside tabs, accordions, toggles, carousels, alerts, the chat window, the floating bar, entrance animations, sticky elements, desktop menu, Elementor 4 classes, variables and components |
| **Partly works** | **Counters** show the final number without counting. **Galleries** open the picture file instead of a viewer. **Phone menu** shows all submenu items at once. **Hover:** one text color change is missing. **Tabs** work, but screen readers aren't told that they are tabs. **Video and audio** play, but the files stay on the WordPress site. **Lists** in Elementor 4 are 10 px too far right. **Titles** of five simple pages are 10 px too far left on phones |
| **Lost** | Search, comments, date, category and tag archives, feeds, the "Skip to content" link, canonical links |

The "Crust" rating shows stars here but not on the original, where Elementor doesn't load their font.

## Compared with the earlier runs

- **Fixed this time:** page titles are correct, because Claude noticed the tool's flaw and worked around it. Text in tabs can have links and bold text.
- **Still there:** an edit saved in Payload doesn't appear on the public page until the site is built again.
- **New:** 15 links in the content still point to the old site: videos, sound and full-size pictures. They break when WordPress is switched off.
- **Fixed later:** we [fixed the refresh problem and the old links](focusreactive-fixes.md) in a copy of the tool.
- **Report:** its closing message names the main gaps, but not the gallery viewer, the phone menu, the tabs or the refresh problem. The generated README points to a `REVIEW.md` that doesn't exist.

## Editing

The site has 44 kinds of section with named fields. Shared Elementor 4 parts are no longer shared: a component used three times became one list, so its design can't be reused elsewhere from Payload.

## Limits of this test

- **One run.** The earlier runs show that sections and code change each time.
- **Simple content.** Most pictures are plain colors, which hides small picture flaws and lowers the percentages.
- **Not on this site during the run:** drafts we wrote, private pages, Elementor Pro, add-on plugins and pages that were edited for years.
- Editing was tested through Payload's API, not by a person in the admin screen.
