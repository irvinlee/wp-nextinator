# Fixing two problems in FocusReactive's tool

Done on 25 December 2026, to learn how hard the tool is to improve. [The feature site run](focusreactive-feature-site.md) found both problems.

## Result

**Both problems are fixed in the tool itself, so every site it converts from now on gets the fixes.** It took under an hour and no new paid run: about 230 added lines of code, plus tests. The changes are in a separate local copy and haven't been offered to FocusReactive.

| Problem | Before | After |
| --- | --- | --- |
| **Edits in Payload** | Public pages stayed old until the site was built again | They show on the next visit. Pages are still served from the cache |
| **Files left on WordPress** | 15 links to videos, sound and full-size pictures | None. The files are in Payload, and the links point to them |

The tool now also lists each linked file it couldn't copy. Before, it hid the warnings from the step that fills Payload.

## How we checked

We rebuilt the feature site from the saved results of its paid run, with the changed tool.

- **Edits:** a changed page, header, footer and picture description, and a new, renamed and deleted page, all showed on the next visit. One edit was made in the admin screen in a real browser, the others through Payload's API.
- **Files:** with WordPress blocked, no page tried to reach it, no picture was broken, and every video and sound played.
- **Nothing else changed:** apart from file addresses, the HTML of all 19 built pages is the same as before.
- **The tool's own checks pass:** 1,002 tests, 13 of them new, plus types and lint.

## Why it was easy

Claude writes the sections, but ordinary scripts create the rest of the project. Both fixes are in those scripts, so they are repeatable and can be tested without AI. Problems in the sections themselves, such as the gallery viewer, the counters and the phone menu, depend on Claude's instructions. Those are harder to fix reliably, and each test needs a paid run.

## Limits

- **No blog collection was tested.** On our test sites the tool turns posts into ordinary pages. Collections use the same refresh code, but only its presence is tested.
- **Videos are still a text field with an address.** Editors can't pick a new one from the media library there. Claude may choose a better field now that videos are in its list of files, but that needs a new run to check.
- **Every edit refreshes the whole site.** This is simple and always correct, but a very large site may want something more precise.
- **Files that are only named in scripts or typed as plain text aren't copied.** A link to such a file is listed as a warning.
