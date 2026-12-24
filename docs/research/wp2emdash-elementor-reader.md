# What wp2emdash's Elementor reader can do

[wp2emdash](https://github.com/nurkamol/wp2emdash) is an MIT-licensed tool that moves WordPress sites to EmDash on Cloudflare. We ran only its Elementor reader on our saved test pages. This is evidence for the decision to reuse it or write our own (WPN-12). It makes no recommendation.

Tested on 24 December 2026 at commit `b42165ea16de2f98ced02b3f0046e0c7f0dda4b2` (version 1.10.0). File and line references are to that commit, and `elementor/` is short for `src/adapters/elementor/`.

## In short

- **It runs on its own.** It needs no Cloudflare account, EmDash, network or WordPress.
- **Older format: no text, link or alt text was lost.** All 30 older-format widgets came out. For 25, nothing visible on our pages was lost. For 5, something visible was lost or changed. The reader reported only one of these changes, an image that moved.
- **Newer format (Elementor 4): not supported.** All 13 widgets were skipped. The Visit us page came out empty.
- **Skipped Elementor 4 content is not always reported as lost.** One paragraph was reported as carrying no content.
- **The reader isn't separate from the rest of the tool.** Without changes, it loads 18 files, and its output is a list of EmDash page sections. One file, `elementor/site.ts`, stands alone.

## Limits of this test

- The pages are made up: 5 different pages with 43 widgets. The three pages on both sites are the same apart from IDs and image addresses, so they are counted once.
- They use 7 kinds of older-format widget. The reader has code for many more, including Elementor Pro widgets, which we didn't test. Its author says it hasn't been run on a real Elementor site (`README.md:139`).
- The pages have no settings for tablet or mobile.
- We compared the output with the stored data and with the pages on the test sites. We didn't build a site from it, so we can't say how it would look.
- We didn't run the rest of wp2emdash. Its later steps compare the result with the live site and may catch some of the losses below (`src/phases/transform.ts:1197-1213`). They also measure the live site's fonts, colors and spacing and use those in the new site (`src/phases/scaffold.ts:373-385`, `src/phases/transform.ts:553`).

## Repeat the run

Needs Docker and Git. Run from the root of this repository. The work folder must be outside it.

```bash
repo="$PWD"; work="$(mktemp -d)"; cd "$work"
git clone https://github.com/nurkamol/wp2emdash clone
git -C clone checkout b42165ea16de2f98ced02b3f0046e0c7f0dda4b2
echo '{ "private": true }' > package.json
"$repo/dev/node.sh" pnpm add --ignore-scripts cheerio@1.2.0 tsx@4.23.15
"$repo/dev/node.sh" node --import tsx "$repo/dev/wp2emdash/read-pages.mjs" clone
```

The script replaces `dev/wp2emdash/output/`, which holds one file per page and one `site-design.json` per site. `sections` is the result, and `diagnostics` is what the reader reports.

The reader takes Elementor's stored page data as it is, so the script changes nothing in it. The script also passes the site's stored colors and fonts, and the page's ID and title, as wp2emdash does. It can't pass the Elementor 4 variables or the image list, because the reader has no input for them.

## Every widget on the test pages

- **Read:** the content is in the output, and no stored setting that shows on our pages was lost.
- **Wrong:** it is in the output, but something that shows on our pages was lost or changed.
- **Skipped:** it isn't in the output.

| Page | Widget | Result | Lost or changed | Reported? |
| --- | --- | --- | --- | --- |
| Our story | Heading 1 "Our story" | Read | Link to the global color and font. Not visible here, because they are also Elementor's defaults for headings | No |
| Our story | Text, two paragraphs with bold | Read | | |
| Our story | Button "See the menu" | Read | | |
| Our story | Image, loaf | Read | Size choice "large". Not visible here, because the column is narrower | No |
| Our story | 3 headings "Flour", "Water", "Time" | Read | | |
| Our story | 3 texts below them | Read | | |
| Our story | Heading 2 "Questions we get asked" | **Wrong** | Centering | No |
| Our story | Classic tabs, 3 tabs | Read | | |
| Our story | 2 texts in the inner section | Read | The inner section became a section of its own | No |
| Our menu | Heading 1 "Our menu" | Read | Same as "Our story" | No |
| Our menu | Text | Read | | |
| Our menu | Icon list, 3 items, one with a link | **Wrong** | The check mark icons. It became a plain bulleted list | No |
| Our menu | Button "Order ahead", opens a new tab | Read | | |
| Our menu | Image, counter, with caption | **Wrong** | The caption became an ordinary paragraph, not tied to the image. Also the size choice "large" | No |
| Our menu | Heading 2 "What we bake each day" | **Wrong** | Centering | No |
| Our menu | Nested tabs, 3 tabs | Read | | |
| Our menu | 3 texts inside the tabs | Read | | |
| Our menu | Image, oven | **Wrong** | Centering and the 768 px size. It also moved to a section of its own | Only the move |
| Seasonal specials | Heading 1 | Read | | |
| Seasonal specials | Text | Read | | |
| Catering (mixed) | Heading 1 "Catering" | Read | Same as "Our story" | No |
| Catering (mixed) | Text | Read | | |
| Catering (mixed) | Elementor 4 paragraph in an older container | **Skipped** | Everything | As a warning that says it carries no content |
| Catering (mixed) | Elementor 4 heading, paragraph, button and image | **Skipped** | Everything | One error for the box around them |
| Catering (mixed) | Text in the last section | Read | | |
| Visit us (Elementor 4) | Heading, paragraph, button and image in the first box | **Skipped** | Everything | One error for the box around them |
| Visit us (Elementor 4) | Heading, 2 paragraphs and divider in the second box | **Skipped** | Everything | One error for the box around them |

Total: 25 read, 5 wrong, 13 skipped.

### Settings

| Setting | Older-format result |
| --- | --- |
| Heading levels, bold, links, "open in new tab", alt text | Kept |
| Tab titles and texts | Kept, in order |
| Apostrophes | Kept straight, as stored. WordPress shows them curly |
| Columns and their widths | Kept |
| Section background from a global color | Kept, as the color's value (`#FFF8EC`). The link to the global color is gone |
| Space above and below (60 px) | Kept |
| Space left and right (20 px) | Dropped, not reported. The reader only takes top and bottom (`elementor/index.ts:277-283`) |
| Color and font of a widget | Dropped, not reported. No widget code reads them, and the output has no place for them on a text block (`src/ir/schema.ts:15-35`) |
| Centering | Sometimes kept. A column, in a section or a row container, keeps it if all its text and button widgets agree (`elementor/index.ts:144-152`). It is lost next to tabs (`src/adapters/wpbakery/index.ts:597-599`), and in a container without columns unless the container itself is centered (`elementor/index.ts:286`, `315-325`) |
| Order of text, images and buttons in a column | Lost, not reported. The output keeps them in three separate lists (`src/adapters/wpbakery/index.ts:801-811`). Our pages hardly show this, because their buttons already come last |
| Image size and image alignment | Dropped, not reported (`elementor/elements.ts:288-300`) |
| Site's global colors and fonts | Read into `site-design.json`. wp2emdash uses that only for a report (`src/phases/transform.ts:1100-1101`) |
| Nesting | Flattened. Inner sections become separate sections |

### Not on the test pages, but worth knowing

We checked these with small throwaway inputs. They aren't part of the saved output.

- Images and buttons inside nested tabs are dropped without a report (`elementor/elements.ts:419-422`). Nested accordions report the image but not the button (`elementor/elements.ts:37`, `413-414`).
- Widgets placed side by side directly in a row container come out stacked, without a report (`elementor/index.ts:163`, `316-324`). An image next to text is the exception: that is reported (`src/adapters/wpbakery/index.ts:776-780`).
- Different top and bottom spacing for mobile is kept (`elementor/index.ts:279`).
- Anything hidden on desktop is left out, even if it shows on mobile. That is reported for a top-level element, but not for a widget or column inside one (`elementor/index.ts:73`, `78-86`).
- A widget hidden only on mobile is shown everywhere, without a report (`elementor/index.ts:78-86`).

## Newer format (Elementor 4)

**Ruled out at this commit.** Nothing in the reader knows the Elementor 4 element names, typed values, styles or variables.

- **Elementor 4 page (Visit us):** 0 sections. The two outer boxes are an unknown type, so the reader skips them with everything inside (`elementor/index.ts:169-171`). It gives one error for each box. The errors don't name the 8 widgets or their text.
- **Mixed page (Catering):** the older parts before and after the Elementor 4 part are read correctly. The Elementor 4 box is skipped with an error.
- **Elementor 4 paragraph in an older container:** skipped with a warning marked `carriesContent: false`, although it has text. The check doesn't look inside Elementor 4's typed values (`elementor/index.ts:204-205`). wp2emdash stops for an error that carries content, but not for this warning (`src/phases/transform.ts:1107`).

The project's own test site runs Elementor 4.4.1, but its pages use only older-format elements (`e2e/lib/plan.ts:146-170`).

## What reuse would involve

### How closely it is tied to wp2emdash

- **Cloudflare:** not at all. The reader calls no Cloudflare or EmDash code.
- **WPBakery reader:** closely. The Elementor reader describes each section with WPBakery setting names (`elementor/index.ts:245-313`). Shared code in the WPBakery reader then chooses the section type (`elementor/index.ts:382`, `src/adapters/wpbakery/index.ts:501-860`).
- **EmDash page structure:** closely. The output is one of 24 fixed section types with EmDash's field names (`src/ir/schema.ts:1-6`, `277-462`). Text is in the Portable Text format.
- **Size:** the reader itself is 4 files with 1,342 lines. Unchanged, it loads 18 files with about 5,500 lines, plus the package `cheerio`.

### Files

| File | Lines | Depends on | Changes needed |
| --- | --- | --- | --- |
| `elementor/site.ts`: element tree, global colors and fonts, values per device | 279 | Nothing | Few for the older format. Add Elementor 4 variables and typed values. It reads only the desktop, tablet and mobile sizes |
| `elementor/elements.ts`: one function per widget | 560 | WPBakery reader, WooCommerce code, Portable Text | Return our page format. Keep colors, fonts, alignment, sizes, icons and captions. Report what is dropped. Add Elementor 4 widgets |
| `elementor/forms.ts`: Elementor Pro forms | 90 | `src/extract/form-logic.ts` (76 lines) | Return our form format. Not tested here |
| `elementor/index.ts`: page structure and backgrounds | 413 | WPBakery reader, `src/scaffold/generate.ts` | Rewrite the parts that produce WPBakery settings and sections, so that nesting is kept. Add Elementor 4 boxes and styles |
| `src/ir/portable-text.ts`: HTML to Portable Text | 198 | `cheerio` | Useful only if our page format stores text as Portable Text |
| `test/fixtures/elementor/`: 13 made-up inputs | | | Usable as test input. The expected results are in wp2emdash's own format |

Elementor 4 support would be new work in every case. There is nothing to extend.

Two of our own rules in `AGENTS.md` matter here. Nothing may be dropped silently, and the reader does that today. Adding a page builder must not require changes to other readers, and this one shares its section code with the WPBakery reader.

### License steps

The MIT license allows copying and changing the code, also in commercial work. It asks for one thing: its copyright line and license text must stay with every copy or substantial part. If we copy or adapt code:

1. Add wp2emdash's full license text, with "Copyright (c) 2026 Nurkamol Vokhidov", to a notices file in this repository.
2. Include that file in the npm package.
3. If any of the code goes into generated apps, include the notice there too.
4. Record which files came from wp2emdash, and from which commit. The license doesn't ask for this, but it makes step 1 checkable.
5. Add `cheerio` as a normal dependency if we need it. It is MIT, and the packages it brings are MIT, BSD-2-Clause or ISC.

Using only the ideas, without copying or adapting code, needs none of this. This is a reading of the license text, not legal advice.

### Does it contain Elementor code?

**We found none from the free Elementor plugin.** We compared the reader and the files it uses with the source of Elementor 3.35.9 and 4.4.4, looking for 10 or more matching code words and symbols in a row. The matches were only common patterns, such as limiting a number to a range. This finds copied text, not code rewritten from the original.

Points to weigh:

- The author read Elementor's GPL source to learn the setting names, and says no code was copied (`docs/spikes/elementor-findings.md:3-7`, `elementor/elements.ts:3-5`). Our rule is to write from documented behavior.
- We don't have Elementor Pro, so we couldn't compare with it. Check or rewrite two small parts before reuse: the form message that the file says is Pro's default text (`elementor/forms.ts:18-19`), and the currency table for Pro's price widget (`elementor/elements.ts:227`).
