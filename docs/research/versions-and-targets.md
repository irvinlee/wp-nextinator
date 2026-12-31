# Supported versions and success targets

Checked on 25 December 2026 for WPN-70, as input for [the WPN-12 decision](../decisions/build-or-reuse.md). The project owner approved both target changes on 26 December 2026, and limited the 90% target to the three real sites on 30 December 2026.

## Supported versions

**No change needed.** Every range in the project proposal still fits the latest releases.

| Software | Range | Latest release | What we checked |
| --- | --- | --- | --- |
| WordPress | 6.8 and later | 7.2 | The latest Elementor requires 6.8. 84.7% of sites counted by WordPress.org qualify |
| PHP | 7.4 and later | 8.6.1 | WordPress 7.2 and Elementor 4.4.4 require 7.4. 95.1% of counted sites qualify. PHP 8.0 as the minimum would drop to 81.9% |
| Elementor | 3.35 and later | 4.4.4 | At least 59.4% of sites qualify. WordPress.org groups the versions before 4.2 together, so the real share is higher |
| Yoast SEO | 27.0 and later | 29.1 | The latest release requires WordPress 7.0, so sites on 6.8 and 6.9 stay on an older Yoast release |
| Node.js | 26 | 26.15.1 | Long-term support until April 2029. Payload requires 26.13.1 or later within version 26 |
| Next.js | 16.5 | 16.5.3 | Payload 3.97.0 accepts 16.4.5 and later, below 17 |
| React | 19 | 19.3.1 | Used in the prototype without problems |
| Payload | 3 | 3.97.0 | Used in the prototype without problems |

**Elementor Pro isn't tested.** The proposal lists it with Elementor, but we have no license. Until we do, only the free version can be called supported.

**Installing Elementor 4 doesn't change old pages.** The share above says which plugin version a site runs, not which data format its pages use.

## Success targets

| Target in the first proposal | Realistic? | Result |
| --- | --- | --- |
| Every published post, page and media file is in the new site or listed in the report | Yes, but not met yet. The prototype's report leaves out the posts, the sample page, the header and the footer | Keep |
| Every old public URL works or redirects | Not tested | Keep |
| At least 90% of widgets and blocks become React components | **Not as written**, see below | Change |
| No major layout differences on desktop or mobile | Yes on our own test pages. Unknown on real sites | Keep, with the definition of "major" from [the page comparison](page-comparison.md) |
| None for editing | Both tools showed that editing can go wrong after a perfect-looking conversion | Add one |

### The 90% target

Our test pages reach 100%, but only because the prototype was built for them.

The proposal counted widgets on 23 live Elementor home pages. Ten types made up 81% of the widgets, and it took about 45 types to reach 90%. Many of the rest came from add-on plugins, which the first version keeps as HTML on purpose. So the target counts widgets that we decided not to convert.

**New target:** at least 90% of the widgets and blocks **that the first version covers** become React components on each of the three real sites in WPN-34. The report also shows the share of all widgets, without a target.

This leaves out add-on widgets, forms, popups and dynamic post listings, as in the proposal's scope. [The widget list](../decisions/widget-list.md#where-the-90-target-applies) says exactly what counts. The number stays provisional until we count widgets on real sites.

### The new editing target

**New target:** a change saved in Payload shows on the site without another build, and a new section added in Payload uses the site's own fonts, colors and spacing.

FocusReactive's result fails the first half, and our prototype fails the second.

## Sources

Read on 25 December 2026: WordPress.org's version, statistics and plugin APIs, the npm registry, the Node.js release schedule and php.net's release list. Shares change daily.
