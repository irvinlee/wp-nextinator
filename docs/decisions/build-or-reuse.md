# Build our own converter, or use an existing one?

**Decided by the project owner on 26 December 2026 (WPN-12): build our own converter, and use FocusReactive's tool as the benchmark.** The benchmark rules and plan changes below are proposals until they are approved.

## Why

**We want our own product, with free and repeatable conversions.** FocusReactive's tool can't offer that, because Claude writes part of every site it converts.

| | FocusReactive's tool | What we want |
| --- | --- | --- |
| **Cost per site** | 12 to 18 US dollars of AI use on our small test sites | None |
| **Same site converted twice** | Looks nearly the same, but the sections and code differ | Identical files |
| **Drafts and private content** | Not converted | Converted, because our plugin reads them inside WordPress |
| **Site content** | Sent to an AI service | Stays on the developer's computer |

**This is a choice about the product, not about quality or effort.** Our tests didn't show that we would match pages better, and building our own is far more work. FocusReactive's tool converted [a site with nearly every free Elementor feature](../research/focusreactive-feature-site.md) without losing a widget, and [two of its problems were quick to fix](../research/focusreactive-fixes.md).

## Options we didn't choose

| Option | Why not |
| --- | --- |
| **Improve FocusReactive's tool** | The least work, but it keeps the AI cost and the varying results |
| **Combine it with our plugin** | Adds drafts, but has the same two problems |
| **Stop** | Our prototype shows that fixed rules can match the original pages closely |

## The benchmark

Our converter runs on the same feature site, and is compared using the same screenshots and the same [major and minor rules](../research/page-comparison.md#differences). FocusReactive's saved result is enough, so no new paid run is needed.

| Check | FocusReactive's result | Ours must |
| --- | --- | --- |
| **Public pages converted** | All 17 | Match it |
| **Widgets missing** | None | Match it. A widget kept as HTML isn't missing, but must be in the report |
| **Pixels that differ, desktop** | At most 1.8% | Match it |
| **Pixels that differ, phone** | At most 4.2%, except one page with 8.8% | Stay within 4.2% on every page |
| **Interactive widgets** | Counters, the gallery viewer and the phone menu only partly work | Work fully if they are on our widget list |
| **Edits saved in Payload** | Need another build | Show without another build |
| **Links to files on the old site** | 15 | None |
| **Two runs on the same site** | Different code | Identical files |
| **Drafts** | Missing | Converted, and never public |
| **Report** | Leaves out several gaps | Lists everything that wasn't converted |

The table uses the tool as FocusReactive publishes it, without our fixes. The feature site has no drafts, so that check runs on the other test sites.

**Check early, not only at the end.** The first check comes after the page layout and basic widgets are converted. If pages that use only those still have major differences, we look at this decision again before building the remaining widgets.

## Risks

- **It's a lot of work.** Our count of 23 live home pages suggests about 45 widget types to cover 90% of widgets. The prototype reads 8 older ones. A short widget list, with the rest kept as HTML, keeps the first version possible.
- **FocusReactive's tool will improve.** Our advantages must be things AI conversion doesn't give: no cost, identical results and private content.
- **Neither tool was tested on a real site.** Elementor Pro, add-on plugins and pages edited for years are still unknown. WPN-34 tests three real sites.

## Decided along the way

- **Payload stays the place to edit content.** No site owner has tried it yet, so one or two should before the first release. See [the trial](../research/payload-editing.md).
- **We write our own Elementor reader** and adapt small parts of wp2emdash's where they help. See [the comparison](../research/elementor-reader-choice.md).
- **Supported versions stay the same.** See [the review](../research/versions-and-targets.md), which also proposes two changes to the success targets.

## Proposed changes to the plan

The tickets for milestones 2 and 3 already assume our own converter, so none is dropped.

| Where | Change |
| --- | --- |
| **New story in milestone 3** | Compare our converter with FocusReactive's result on the feature site: once after WPN-119, and once before WPN-34 |
| **WPN-110, 113 to 118, 121 and 142** | Remove "Check this subtask against the decision in WPN-12" |
| **WPN-114** | Add: a new section uses the site's own fonts, colors and spacing |
| **WPN-117** | Use the feature site for the widget examples instead of making new ones |
| **WPN-120** | Name the counter and the gallery viewer, which are easy to get only half right |
| **WPN-135** | Also list search and comments, which the first version doesn't convert |
| **WPN-138** | Add canonical links |
| **WPN-34 and WPN-144** | Use the new 90% target, which counts only what the first version covers |
| **Proposal** | Add this decision, the test results, the new targets, and search as not included |
| **`AGENTS.md`** | List Elementor Pro as untested |
