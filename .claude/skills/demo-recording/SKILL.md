---
name: demo-recording
description: Records a polished demo video (MP4, optionally GIF) of a web page or app being used in a real browser, with title cards, captions, a visible mouse pointer and smooth scrolling. Use whenever the user wants a demo, screen recording, screencast, walkthrough, product video, before/after clip or GIF of the test sites, the prototype, a converted page or an admin screen, including for a pull request, README, Jira ticket or presentation, even if they only say "show this working in a video". Not for still screenshots or for checking whether something works.
---

# Demo recording

You write a short demo script, `record.sh` plays it in a browser in Docker and saves the video, and you check the result before showing it. It records browser pages only, without sound.

## 1. Plan the story

Decide who will watch and the one thing they should remember. If the request leaves that open, choose the most likely reading and mention it when you deliver.

- Aim for 20 to 60 seconds. Suggest separate videos for separate points.
- Start with a title card, show the result early, and end on the finished state.
- For WordPress to Next.js, show the same page and the same action on both sides, so viewers can compare.

## 2. Get the pages ready

Check that each address responds. `dev/test-sites/README.md` and `prototype/README.md` explain how to start them. If the test sites are down, ask before starting them, because other worktrees share them. Stop only servers you started.

Try the steps against the real page first to find reliable locators. Don't guess them.

Recordings get shared, so everything visible must be safe to publish:

- Use the made-up test content. Ask before recording a real or client site, and keep that video out of Git.
- Log in inside `prepare`, which isn't recorded. The test sites' login is in their README. For any other password, ask the user to set `DEMO_PASSWORD`, and read it with `process.env.DEMO_PASSWORD`.
- Look for names, emails, keys and unrelated notices on screen. The WordPress admin often shows plugin adverts. Choose another screen rather than hiding them by changing the site.
- If the demo changes data, say so before recording, and restore what you changed.

## 3. Write the demo script

Save it as `demo-recordings/<name>.mjs`. Git ignores that folder. Copy the shape of [examples/menu-tabs.mjs](examples/menu-tabs.mjs):

| Part | Use |
| --- | --- |
| `viewport` | Optional. 1280x720 by default, 390x844 for a phone. The video has the same size |
| `prepare({ page })` | Not recorded. Log in, open slow pages once so they load quickly later, and end on the first page to show |
| `run(helpers)` | Recorded |

| Helper | What it does |
| --- | --- |
| `page` | The [Playwright page](https://playwright.dev/docs/api/class-page). Clicks show a moving pointer and a highlight |
| `title(text, subtitle)` | Full-screen card, removed after the time it takes to read |
| `caption(text)` | Text at the bottom. Waits for the reading time, then stays until the next caption, title or scroll |
| `clearCaption()` | Removes the caption |
| `scrollTo(locator)` | Scrolls smoothly until the element is in the middle |
| `pause(milliseconds)` | Holds the picture |

What makes a demo easy to follow:

- Scroll with `scrollTo` before clicking something off screen. Otherwise the page jumps.
- Type with `locator.pressSequentially(text, { delay: 90 })`. `fill` shows the text all at once.
- Wait for the result of each action, such as `page.getByText('Saved').waitFor()`, then pause for a second or two so viewers can see it.
- Write captions of up to about 12 words that say why the step matters. Mention only what is on screen at that moment.
- Never fake a result by editing the page. If a feature doesn't work, tell the user instead of recording around it.

## 4. Record

```bash
.claude/skills/demo-recording/scripts/record.sh demo-recordings/<name>.mjs
```

Add `--gif` only for places that can't play video, such as an image in a README. GIFs are larger and less smooth.

The files go in `demo-recordings/<name>/` and replace the previous ones. The first run takes about a minute longer, because it builds the Docker image. A failed step stops the recording, prints the error and saves `failure.png`. `HTTP` and `Page error` lines are problems on the page itself, so check whether they affect what viewers see.

## 5. Check it before you show it

You can't watch the video, but `contact-sheet.png` shows up to 24 moments with their times. Open it and check that:

- every caption matches the picture and doesn't cover what it describes
- each action and its result are visible, with no blank, loading or error screens
- nothing private is visible
- no scene is too short to follow or drags on

To look closer at one moment, take a full-size frame:

```bash
docker run --rm --user "$(id -u):$(id -g)" -v "$PWD/demo-recordings/<name>:/output" --entrypoint ffmpeg \
  wp-nextinator-demo-recorder -v error -y -ss 7.5 -i /output/<name>.mp4 -frames:v 1 /output/frame.png
```

Fix the script and record again until all of that holds.

## 6. Deliver

Give the full path of the video, its length, and one line on what it shows. Mention anything on screen that viewers might question. Say that you checked still frames, not the moving video, so the user should watch it once before sharing.

Don't commit, upload or attach a video unless the user asks. This repository is public.
