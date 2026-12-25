# Build our own converter, or use an existing one?

**Status: draft, waiting for the project owner's approval (WPN-12).** Written on 25 December 2026.

## Proposed decision

**Don't start the full build yet. First, test FocusReactive's tool and our prototype on a site with nearly every free Elementor feature, then choose with the rules below.**

Milestones 2 and 3 wait for that result.

## Why

The proposal lets us continue if "pages look close to the original, and our approach has a clear advantage".

| Condition | Met? |
| --- | --- |
| Pages look close to the original | **Yes, on pages we made ourselves.** At most 0.63% of pixels differ |
| Our approach has a clear advantage | **Not shown** |
| Tested on a real Elementor site, as the proposal planned | **No.** A site with nearly every free feature comes first |

[The comparison](../research/page-comparison.md) weakened the reasons for building our own:

| Expected advantage | What we know now |
| --- | --- |
| Better visual match | No. Both are almost identical to the originals |
| No AI cost | True, but small. FocusReactive's two runs cost 12 and 18 US dollars, far less than building and maintaining our own tool |
| Repeatable results | Shown on a small scale. FocusReactive's two runs looked nearly the same, but gave different sections and code. We don't know whether users care |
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

We use a made-up site with nearly every feature of the free Elementor plugin. It costs less than finding a real site, contains nothing private, and shows which feature causes each problem.

1. Run FocusReactive's tool on it twice, to see how much its results vary.
2. Mark every feature as working, partly working or lost.
3. Run our prototype on it, and check that it keeps and reports everything it can't convert. Its looks aren't scored, because it reads only 8 older widget types.
4. Fix FocusReactive's empty titles and its missing updates after an edit, to learn how hard it is to improve.

**What this test can't show:** Elementor Pro, add-on plugins, and pages that were edited for years. If the choice is still close, we need a real site before deciding. In any case, we test one before the first release. Its owner must agree that its content is sent to Claude, because FocusReactive's tool does that.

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

- **Proposal:** add the feature site test to stage 1, the new targets, and FocusReactive's results.
- **Jira:** add a story for this test to milestone 1. Milestones 2 and 3 keep their tickets, but wait.
- **`AGENTS.md`:** list Elementor Pro as untested.
- **Milestone 2 work that already exists** can stay. The extra test site content (WPN-94 and WPN-97) helps with every option. The project folders and checks (WPN-14) are only fully useful if we build our own converter.
