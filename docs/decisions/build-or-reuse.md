# Build our own converter, or use an existing one?

**Status: draft, waiting for the project owner's approval (WPN-12).** Written on 25 December 2026.

## Proposed decision

**Don't start the full build yet. First, run FocusReactive's tool and our prototype on one real Elementor site, then choose with the rules below.**

Milestones 2 and 3 wait for that result.

## Why

The proposal lets us continue if "pages look close to the original, and our approach has a clear advantage".

| Condition | Met? |
| --- | --- |
| Pages look close to the original | **Yes, on pages we made ourselves.** At most 0.63% of pixels differ |
| Our approach has a clear advantage | **Not shown** |
| Tested on a real Elementor site, as the proposal planned | **No** |

[The comparison](../research/page-comparison.md) weakened the reasons for building our own:

| Expected advantage | What we know now |
| --- | --- |
| Better visual match | No. Both are almost identical to the originals |
| No AI cost | True, but small. FocusReactive's run cost about 18 US dollars, far less than building and maintaining our own tool |
| Repeatable results | Shown on a small scale. We don't know how much FocusReactive's results vary, or whether users care |
| Drafts and other private content | Likely, but the plugin doesn't exist yet. WordPress also gives drafts to logged-in users through its REST API, so another tool could add them |
| A complete report of what wasn't converted | Not yet. Ours also has gaps |

FocusReactive is ahead on scope: it converted the whole public site, including the header, footer and posts. Its result isn't ready to publish, but its known problems look small to fix. We haven't tried.

## The options

| Option | For | Against |
| --- | --- | --- |
| **Build our own** | Full control, repeatable, can read everything inside WordPress | By far the most work. About 45 widget types are needed to cover 90% of widgets |
| **Improve FocusReactive's tool** | Works today, MIT license, much less work | Depends on another project and on AI. Results may vary. Can't see drafts today |
| **Combine them:** our plugin and checks, their conversion | Keeps the parts that only we would have | Untested. We don't know how well the parts fit |
| **Stop** | No more cost | Gives up before the most important test |

## The test

1. Choose one real Elementor site that we may copy, with 10 to 20 pages. Its owner must agree that the content is sent to Claude, because FocusReactive's tool does that.
2. Run both tools on it, and FocusReactive's tool twice, to see how much its results vary.
3. Compare them with `dev/compare/`, and count the widgets that each one handles.
4. Fix FocusReactive's empty titles and its missing updates after an edit, to learn how hard it is to improve.

The site and everything made from it stay out of this repository.

## How we choose afterwards

| If | Then |
| --- | --- |
| FocusReactive's result needs only small fixes, and its two runs are similar | Improve it, or combine it with our plugin. Don't build our own converter |
| It loses content, breaks layouts or varies a lot, and our approach avoids that | Build our own, as planned |
| Neither gives a usable start | Stop, or choose a smaller goal |

## Decided either way

- **Payload stays the place to edit content.** Both tools work with it. No site owner has tried it yet, so one or two should before the first release. See [the trial](../research/payload-editing.md).
- **If we build our own, we write our own Elementor reader** and adapt small parts of wp2emdash's where they help. See [the comparison](../research/elementor-reader-choice.md).
- **Supported versions stay the same, and two targets change.** See [the review](../research/versions-and-targets.md).

## What changes once this is approved

- **Proposal:** add the real-site test to stage 1, the new targets, and FocusReactive's results.
- **Jira:** add a story for the real-site test to milestone 1. Milestones 2 and 3 keep their tickets, but wait.
- **`AGENTS.md`:** list Elementor Pro as untested.
- **Milestone 2 work that already exists** can stay. The extra test site content (WPN-94 and WPN-97) helps with every option. The project folders and checks (WPN-14) are only fully useful if we build our own converter.
