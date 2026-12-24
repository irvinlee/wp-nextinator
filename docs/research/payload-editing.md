# Can site owners edit converted pages in Payload?

Tested on 2026-12-24 for WPN-69, with Payload 3.97.0, Next.js 16.5.3, React 19.3.1 and Node.js 26.15.1.

## Answer

**Technically, Payload works for this, and we recommend continuing with it. Whether site owners can use it comfortably is unproven**, because no owner has tried it.

Converted pages loaded into Payload looked the same as before, and could be changed, moved, copied and saved without damage to other parts. This took several corrections to how Payload behaves by default, listed below.

What an owner would notice:

- **They can't change how anything looks.** Color, size, spacing, alignment of a section and number of columns could all be changed in Elementor. Here they are stored but hidden. Only text can be formatted, such as bold, headings, lists and centering.
- **A new section or button has no styling and looks broken.** Copying an existing one works well.
- **A replaced image can appear at a different size.**
- **Text is three or four levels deep**, behind rows with old or meaningless names.

The last three can be improved in the converter and the app. The first is a choice about how much to offer. Depth is partly a limit of Payload: sections can only be nested to a fixed number of levels.

What it costs to run: Payload needs a server that is always on, and a database. The converted pages alone are plain files that any web host can serve.

What wasn't tested: undo, drafts, live preview, and pages that are stored ready-made. Changes appeared as soon as they were saved because the test builds the page on every visit.

The other option, keeping WordPress as a hidden backend, wasn't tested either, so this says nothing for or against it. With it, owners would keep an editor they already know.

## What was tried

Two converted pages were loaded into Payload: "Our menu" (nested layout, text, image with caption, button, icon list, tabs) and "Catering" (older and newer Elementor formats together). Neither has text with much formatting, so a third, made-up page adds that: "Formatted text", from `prototype/test/formatted-text.ts`. A script then made the edits in the real admin screen, in Chromium, on a production build. After each edit, the stored data and the page at 1280 and 390 px were compared with the version before it.

Each part of a page becomes a "block" in Payload:

| In the page | In Payload |
| --- | --- |
| Section, column | Block that holds other blocks |
| Heading, button, caption, list item | Plain text field |
| Paragraphs | Payload's text editor, or HTML if the editor would lose something |
| Image | Upload. The alt text is stored with the place where the image is used, so one image can have different alt texts |
| Styles, HTML tag, hidden screens | Stored with the block, never shown to the editor |

## Before any edit

| Page | 1280 px | 390 px |
| --- | --- | --- |
| Our menu | 0 pixels different | 0 pixels different |
| Catering | 0 pixels different | 0 pixels different |

This compares the page from Payload with the same page without Payload. A test also saves all six converted pages and the made-up one in a real Payload database, three times each. The six come back unchanged. In the made-up one, only the way the HTML is written differs, not what it shows.

## The edits

| Edit | Result |
| --- | --- |
| Change a heading | Works |
| Change text inside a tab | Works |
| Make a word bold | Works |
| Change one word in a text with links, line breaks, a list and centered text (made-up page) | Works. Only that word changed |
| Change only a heading, twice, on a page with unusual links (made-up page) | Works. The links stay the same. With Payload's own link field they broke, see below |
| Make a word bold and italic | Works |
| Replace an image, with new alt text | Works. The new alt text is used, only in that place. The old caption stays |
| Replace an image, without changing the alt text | The old alt text is emptied, because it describes the old image. There is no warning |
| Replace the oven image, which had a smaller size | **Wrong size.** It grew from 768 to 1140 px wide, because only the old file's size is known, not the size chosen in Elementor |
| Swap two sections by dragging | Works. Styles move with them |
| Move a list item | Works |
| Delete a list item, a section or an image | Works. No gap or error |
| Copy a section or a button, then change it | Works. The copy looks the same. Its link and row name are copied too. Tabs in a copied section work separately from the original |
| Add a new section with a heading, text and button | **Looks broken.** Text touches the edge of the screen in the wrong font, and the button looks like a plain link |
| Add a new button next to the old one | **Looks broken.** A pink link instead of a green button |
| Add an empty divider, image or tabs | Shows nothing. The page still works |
| Clear a heading | The heading disappears. No default text comes back |
| Press Enter in an Elementor 4 paragraph | Gives a line break, because that element is a single paragraph |
| Enter a dangerous link address (`javascript:`), or one without its start (`www.example.com`) | Refused, with a message that says how an address must start |

## What was awkward

- **Depth.** From the page's edit screen, it takes 3 clicks to open the main heading, and 4 to open the text in a tab. Payload remembers which rows were open.
- **Names.** A row shows its type and a name, such as "Section: Our menu". The loader takes the name from the first text inside. The name doesn't change with the text, so after an edit "Our menu" held the heading "Our winter menu". A section and the column inside it often get the same name. Tabs are only called "Tab 01", "Tab 02". Without the loader's names, every row says "Untitled".
- **No view of the page while editing.** A button opens the page in another tab. Payload has a live preview, which wasn't tested.
- **Some text still shows as code.** Text that the editor would change is kept as HTML, so nothing disappears, but the owner sees code. Of 51 common pieces of text we wrote as tests, 34 open in the text editor and 17 stay code:
  - colored, highlighted, small or larger text, and capitals set as a style
  - unusual weights: 300 anywhere, or 400 inside a heading or bold text
  - tables, images and lines inside text
  - CSS classes, and invisible places to link to
  - `nofollow` links, and links inside underlined text
  - a numbered list that doesn't start at 1, and loose text next to a paragraph
- **A block can close again.** A block opened within about half a second of typing sometimes closed itself. A second click opened it, and no text was lost. A person rarely works that fast.

## Limits and problems in Payload

**Defaults that we must override.** The prototype does, and the real app must too:

| What Payload does by default | What the prototype does |
| --- | --- |
| **Breaks links in text that nobody edited.** On every save, it encodes link addresses that it doesn't recognize. `#` became `%23`, then `%2523` after the next save. This also hit addresses such as `/new/caf%C3%A9/`, and `tel:` links with spaces couldn't be loaded | Uses its own address field, which stores the address as it is and refuses dangerous ones |
| Gives a copied section new IDs, but not the parts inside it if their IDs come from Elementor. Tabs in the copy then controlled the original | Gives every part an ID in Payload's own form |
| Drops formatting in the browser if its button isn't switched on, such as superscript, although the server accepts it | Switches on every kind that it loads |
| Asks Gravatar for the user's picture, which sends a scrambled form of the email address, and loads its code field from a public server (jsDelivr) | Uses neither |

**A section can't contain itself.** Payload's edit screen fails with "Maximum call stack size exceeded", or runs out of memory. So each level must be a block of its own, up to a fixed number. How the levels are set up matters more than how many there are:

| Setup | Empty edit screen |
| --- | --- |
| Sections, tabs and old parts can all contain each other, 8 levels, written out in place | 75 MB, 12 seconds |
| The same, 9 levels, with Payload's `blockReferences` | 0.1 MB, but 12 seconds the first time, and 941 MB of server memory |
| **Used now:** 12 levels of sections, and 12 more inside tabs and old parts, with `blockReferences` | 0.1 MB, 0.3 seconds, and 240 MB of server memory |

In a separate review, 20 levels were as fast when only sections could be nested. A page that used all 24 levels opened in about 1 second and could be edited.

The price is that tabs can't be put inside tabs, and an unconverted part inside them can't hold other parts. The loader refuses such a page, or one that is too deep, with a message. It never cuts anything off.

**Other points:**

- GraphQL, one of Payload's two public APIs, also failed with self-containing sections. The prototype turns it off because it isn't needed.
- Payload adds a few headers to every public page, including `X-Powered-By: Next.js, Payload`.
- No problem came from Next.js 16.5.3, React 19.3.1 or Node.js 26.

**Access without logging in:** published pages and all uploaded images can be read. Users can't be listed, and nothing can be changed. Any upload is public at once, even if no page uses it.

## Cost

| | Without Payload | With Payload |
| --- | --- | --- |
| Installed files | 516 MB | 994 MB |
| Packages | 77 | about 450 |
| Clean build | 7 seconds | 26 to 29 seconds (63 seconds the very first time) |
| Build output | 30 MB | 193 MB |
| Scripts and styles of a public page | 603 kB | 605 kB |

Visitors download nothing extra. `pnpm build` works without a database or settings.

Payload and its packages use the MIT license. The packages they bring use MIT, BSD, ISC, Apache 2.0 and similar permissive licenses. Two packages have licenses with more conditions: libvips, used by sharp to resize images (LGPL), and lightningcss, used for building and testing (MPL). Both were already installed before Payload, through Next.js and the test tools. pnpm blocks the install script of one package, esbuild, and everything works without it.

## What the real converter needs

1. **Default styles for each kind of block**, taken from the site's own design, so that a new section or button matches the rest.
2. **The image size chosen in Elementor**, with its maximum width and height, not only the size of the file.
3. **A name for each section**, from Elementor's own element names if the owner set them.
4. **A fixed number of levels.** Twelve levels of sections, plus twelve inside tabs, are cheap. Merging wrappers that add no styling still helps owners, who have fewer rows to open. Tabs inside tabs, and pages that are too deep, need another form, such as kept HTML, and a line in the conversion report.
5. **Styles stored with each block**, apart from the text, as here. This is why moving and copying work.
6. **A check of every text** before it goes into the text editor, which compares how it looks and not how it is written, and a list of texts kept as HTML in the conversion report. Adding text color, size and tables to the editor would leave fewer of them.
7. **Alt text with each use of an image**, not with the file.
8. In the app: row names that follow the text, a required choice between alt text and "decorative", and a live preview.

## Limits of this test

- A script did the edits, not a site owner. Watch one or two people try it before deciding for good.
- Two small converted pages and a made-up one, one language and one editor at a time. Header, footer and menus aren't in Payload.
- The page is built on every visit. Clearing a cached page after an edit wasn't tested.
- Drafts, undo, user roles, hosting and databases other than SQLite weren't tested.
- The WordPress alternative wasn't tried, so this is not a side-by-side comparison.
