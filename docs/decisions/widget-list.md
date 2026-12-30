# Which Elementor widgets become React components?

**Draft for WPN-117, 30 December 2026. The project owner hasn't approved the list yet.**

The first version turns **27 widgets** in the older format and **13 elements** in the Elementor 4 format into React components. Every other widget is kept as HTML and listed in the report.

This covers Elementor only. The WordPress blocks are listed in WPN-125 and WPN-126.

## How we chose

A widget is on the list if both are true:

- **It needs a component.** Someone will want to edit its text or pictures in Payload, or it has to react to a click, a key or scrolling.
- **We expect it on ordinary business sites.**

**The second point is our judgment, not a measurement.** The proposal counted widgets on 23 real home pages, where ten types made up 81% of the widgets. It didn't save which types they were. The first real sites (WPN-34) will show whether the list is right.

## Older format

| Ticket | Widgets | Component |
| --- | --- | --- |
| WPN-119 | `heading` | Heading |
| | `text-editor` | Text |
| | `image` | Image |
| | `button` | Button |
| | `icon` | Icon |
| | `icon-list` | Icon list |
| | `divider` | Divider |
| | `spacer` | Spacer |
| | `video` | Video |
| WPN-120, first | `image-box`, `icon-box` | Box |
| | `tabs`, `nested-tabs` | Tabs |
| | `accordion`, `nested-accordion`, `toggle` | Accordion |
| | `image-gallery` | Gallery with a viewer |
| | `image-carousel` | Carousel |
| | `testimonial` | Testimonial |
| | `social-icons` | Social icons |
| | `counter` | Counter |
| | `google_maps` | Map |
| | `menu-anchor` | Anchor |
| WPN-120, last | `progress` | Progress bar |
| | `star-rating`, `rating` | Rating |
| | `alert` | Alert |

The last group is the first to go if the work takes too long. Without a component, these widgets still look right as HTML, but they are harder to edit.

Sections, columns and containers are layout, not widgets. WPN-118 converts them.

## Elementor 4

| Elements | Component |
| --- | --- |
| `e-heading` | Heading |
| `e-paragraph` | Text |
| `e-image` | Image |
| `e-button` | Button |
| `e-svg` | Icon |
| `e-divider` | Divider |
| `e-self-hosted-video`, `e-youtube` | Video |
| `e-google-maps` | Map |
| `e-list` | List that can hold other elements |
| `e-tabs` | Tabs |
| `e-accordion` | Accordion |
| `e-component` | The elements inside it, with its changed texts filled in |

The parts of lists, tabs and accordions, such as `e-tab`, belong to their parent. `e-flexbox`, `e-div-block` and `e-grid` are layout.

## Kept as HTML

"Rare" is our expectation too, not a measurement.

| Widgets | Why | What is lost |
| --- | --- | --- |
| `html`, `shortcode` | They are already HTML, or become HTML in WordPress | Scripts, which WPN-134 removes |
| `text-path` | Rare | Easy editing |
| `audio` | Rare, and shows a player from another website | Easy editing |
| `link-in-bio` | Rare, and made for a page of its own | Easy editing |
| `contact-buttons`, `floating-bars-var-1` | Rare | Opening the chat window and closing the bar |
| `e-background-video` | New and rare | The play and pause buttons |
| WordPress's own widgets, `wp-widget-*` | Made for sidebars, and probably rare on Elementor pages | Updates: lists of posts, comments and categories, and the calendar, stay as they were at the export |
| Elementor Pro widgets | We can't test them without a license | Depends on the widget. Forms, popups and post lists are listed for manual replacement |
| Add-on widgets | Out of scope for the first version | Depends on the widget |

The report names every widget kept as HTML, its page and what no longer works.

**FocusReactive's tool does more here.** On the feature site, its chat window and floating bar work.

## Where the 90% target applies

**Only to the three real sites in WPN-34,** as the project owner decided on 30 December 2026. The feature site uses nearly every widget once or twice, so reaching 90% there would mean building almost all of them.

| | Counted? |
| --- | --- |
| Elementor's free widgets, including those kept as HTML in the table above | Yes |
| Standard WordPress blocks | Yes |
| Layout, such as sections, containers, groups and columns | No |
| WordPress's own widgets, Elementor Pro and add-on widgets | No |
| Forms, popups, search, comments and lists of posts | No |

A widget on the list that falls back to HTML, for example because of a setting we can't read, counts as not converted. The report also shows the share of all widgets and blocks, without a target.

## Test pages

Every widget and element on the list is already on the [feature site](../../dev/test-sites/README.md#feature-site), so none had to be added. `setup.sh features` stops if a free widget isn't on any page, unless a reason is given.
