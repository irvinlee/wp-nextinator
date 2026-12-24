# Reuse wp2emdash's Elementor reader, or write our own?

Evidence for the WPN-12 decision, 24 December 2026. It compares [the test of wp2emdash's reader](wp2emdash-elementor-reader.md) with what we learned from [the prototype](../../prototype/README.md).

## Recommendation

**Write our own reader, and decide case by case whether to adapt small parts of wp2emdash's.**

Reusing the whole reader would save no work on Elementor 4, which we must support, and little on styling, nesting and reporting. Its strength is the number of older-format widgets it covers, but that code returns EmDash's content, not ours.

This is a recommendation, not the decision. That belongs to WPN-12.

## Comparison

| | Reuse the whole reader | Write our own |
| --- | --- | --- |
| **Elementor 4** | Not supported. All 13 widgets on our pages were skipped, and there is no code to extend | The prototype reads the 7 element types on our pages. Shared classes and other Elementor 4 elements are only listed or kept as basic HTML |
| **Older format, content** | Its strength: code for 42 widget types, including Elementor Pro forms. We tested 7, and no text, link or alt text was lost | The prototype reads 8 widget types, 7 of them on our pages. Each further widget is new work |
| **Older format, look** | Keeps section backgrounds, column widths, and top and bottom spacing. Drops widget colors, fonts, image sizes and side spacing, mostly without a report | Kept for the settings on our pages. Other settings are listed in a report |
| **Page structure** | Flattens nested sections into 24 fixed section types | Keeps the nesting |
| **"Never drop content silently"** | Reports many losses, but not all | Built around this rule. Our review still found silent losses. The ones it found are fixed |
| **Work needed** | Rewrite the page structure part, change every widget function to return our format, add styling and reports, then add Elementor 4 | Add widgets one at a time, starting with the most used |
| **Upkeep** | Later fixes to files we rewrite couldn't be merged easily | We maintain only our own code |
| **License** | MIT. Its notice must stay with copied code, also in generated apps that contain any | No extra steps |
| **Risk of Elementor (GPL) code** | None found, but its author read Elementor's source for some widgets, and we couldn't check two small Pro parts | We control how it is written, but must record where Elementor's default texts and values come from. The prototype doesn't |

## Two different approaches

wp2emdash rebuilds pages from a fixed set of sections. Later steps measure the live site's fonts, colors and spacing, and check the page text against the live site. We didn't test those steps, so its finished pages may look better than its reader's output suggests.

Our approach carries each widget's own styling over from the saved data. The widget functions in wp2emdash don't return that, so they would all need changes.

## Parts we could still reuse

| Part | Size | Why it could help |
| --- | --- | --- |
| Elementor Pro form reader | 166 lines in two files | It has few ties to the rest, and our prototype has no form reader. Forms aren't converted in the first version, but we do have to list them |
| Template, popup and media code in `elementor/site.ts` | Part of 279 lines | Finds header and footer templates, the active kit and popup triggers. The prototype does none of this |
| Helpers for links, media, icons and dynamic tags | About 100 lines | Details that are easy to miss |
| 13 made-up test inputs | | Cover all 42 widget types. They are written by hand, not saved by Elementor |

Each part would need our output format, a report of what is dropped, and the MIT notice. The author marks the Pro setting names as unverified.

Two uses need no license steps: its widget list as a checklist, and running it beside our reader to find text that ours missed.

## The project itself

wp2emdash is capable but young. Its first commit was five weeks before this comparison. All but one of its 427 commits, all from one person, were made in the first eight days, and its Elementor reader hasn't changed since 22 November. Its README says that reader hasn't run on a real Elementor site.

## Costs and risks of writing our own

- **Many widgets to write.** The project proposal counted widgets on 23 live Elementor home pages. Ten types made up 81% of the widgets used, and about 45 types covered 90%. The prototype reads 8 older types.
- **Our reader is unproven too.** It has only read made-up pages, on one theme, with a small set of settings.
- **The prototype is throwaway.** The real reader should reuse what we learned, not necessarily its code.
- **We are comparing our own work.** Try both on real Elementor sites before relying on this.

## What would change this recommendation

- **Real sites need many older-format widgets that wp2emdash already reads.** Then adapting its widget functions is worth more, even with our own page structure.
- **Real sites rarely use Elementor 4.** We don't know yet how common it is on the sites we will convert.
- **wp2emdash adds Elementor 4 support**, or separates its reader from EmDash's sections.
