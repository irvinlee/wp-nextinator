# wp-nextinator

Turns a WordPress site into a Next.js app. A PHP plugin exports the site as one package, and a Node.js command converts that package into a Next.js and Payload project.

**Status: planning.** `format/` has the first version of the export format. `converter/` and `components/` hold only their package files and licenses so far, and `plugin/` can export posts, pages, categories, tags and authors, but only from code. It has no admin page yet, and its packages are incomplete. If a folder or script doesn't exist, say so and don't assume it works. Update this file in the same change that creates or renames one.

## Layout

| Folder | Contents | License |
| --- | --- | --- |
| `plugin/` | WordPress export plugin (PHP) (exists) | GPL-2.0-or-later |
| `format/` | Versioned JSON Schema for the export package, a sample package and the package checker. See its README.md (exists) | MIT |
| `converter/` | Command-line converter (TypeScript) (exists) | MIT |
| `components/` | React components copied into generated apps (exists) | MIT |
| `prototype/` | Throwaway Next.js test of how closely converted Elementor pages match the originals, and of editing them in Payload, separate from `converter/` (exists) | MIT |
| `dev/test-sites/` | Docker Compose setup and made-up content for four local WordPress test sites, three with Elementor and one with a block theme, and saved Elementor data in `elementor-data/` (exists) | MIT |
| `dev/qa/` | Playwright browser launcher for the QA agent in `.claude/agents/qa.md` (exists) | MIT |
| `dev/wp2emdash/` | Script that runs wp2emdash's Elementor reader on the saved Elementor data, and its output (exists) | MIT |
| `dev/compare/` | Script that compares converted test pages with their WordPress originals (exists) | MIT |
| `dev/node.sh` | Runs a command with Node.js 26 in Docker, for computers without it (exists) | MIT |
| `dev/php.sh` | Runs a command with PHP 7.4 and Composer in Docker, for computers without them (exists) | MIT |
| `test/` | Tests that cover the whole repository, such as each folder's license (exists) | MIT |
| `.github/workflows/` | Checks that run on every pull request (exists) | MIT |
| `docs/decisions/` | Explanations of complex decisions, one Markdown file each (exists) | MIT |
| `docs/research/` | Results of tests that decisions rely on, one Markdown file each (exists) | MIT |

## Commands

```bash
pnpm install
pnpm test                    # all TypeScript tests
pnpm test path/to/file       # one test file
pnpm typecheck
pnpm lint
pnpm check-package <folder>  # check an unpacked export package

# Run these from plugin/
composer install
composer lint                # PHPCS: WordPress standard, plus PHP 7.4 compatibility
composer test                # PHPUnit

# Local test sites (needs Docker), from dev/test-sites/. See its README.md.
./setup.sh                   # start the sites, install WordPress, themes and plugins, create test content
./setup.sh features          # the site with nearly every free Elementor feature, not started by default
./check-export.sh            # export the sites with the plugin, and compare the packages with their databases
./save-elementor-data.sh     # save the old and new sites' Elementor data to elementor-data/

# Without Node.js 26 installed (needs Docker)
dev/node.sh pnpm test        # works with any command, in the current folder

# Without PHP and Composer installed (needs Docker), from plugin/
../dev/php.sh composer test                   # PHP 7.4
PHP_VERSION=8.4 ../dev/php.sh composer test   # another PHP version
```

The root `pnpm` commands cover `format/`, `converter/`, `components/` and `test/`. `prototype/` has its own. After changing dependencies, update the lockfile with `dev/node.sh pnpm install`, because pnpm outside the container can leave out entries that CI needs.

Before saying a change is done, run the tests, type check and lint for each part you touched, and report the real results.

## Worktrees

`claude --worktree <name>` starts a session in its own copy of the repository, so parallel work doesn't collide. Copies go in `.claude/worktrees/<name>/`, which git ignores, on a new branch named `worktree-<name>`.

- New worktrees start from `origin/main`, so uncommitted and unpushed work isn't in them.
- Claude Code copies the ignored files listed in `.worktreeinclude`. A plain `git worktree add` doesn't.
- All worktrees share one set of test sites. Running `setup.sh` in a worktree switches those sites to that worktree's scripts and content. For a separate set, run `COMPOSE_PROJECT_NAME=wpn-<name> OLD_PORT=8084 NEW_PORT=8085 BLOCK_PORT=8086 ./setup.sh`, and use the same variables with every later `docker compose` command. Delete the set with `docker compose down -v` before removing the worktree.

## QA agent

`@agent-qa` checks behavior in a real browser and reports pass or fail. Give it a Jira ticket (`@agent-qa WPN-7`) or a description (`@agent-qa check that the tabs on /our-menu/ switch`). It needs Docker. It reads tickets through Jira's REST API when `JIRA_EMAIL` and `JIRA_API_TOKEN` are set, and through the Atlassian connector otherwise. Playwright runs in a container, so there is nothing else to install. Screenshots go to `qa-results/`, which git ignores.

## WordPress review agent

`@agent-wp-reviewer` reviews PHP and WordPress changes for security, data handling, compatibility, performance and WordPress.org rules. With no target it reviews the current branch, including uncommitted work. It also takes a file, commit, branch or PR number. It reports findings and never edits code. It checks claims against the WordPress and Elementor source in the local test sites, so it works best with them running.

## WordPress engineer agent

`@agent-wp-engineer` writes and fixes PHP and WordPress code, then tests it on the local test sites. Give it a feature, a bug or findings from `@agent-wp-reviewer`. It follows the same standards as the reviewer, so change those in `.claude/agents/wp-reviewer.md`. It edits files and can rerun `setup.sh`, but doesn't commit or push.

## Node.js review agent

`@agent-node-reviewer` reviews Node.js and TypeScript changes in `converter/` and `format/` for unsafe input, lost content, repeatable output, command-line behavior and npm packaging. It takes the same targets as `@agent-wp-reviewer`, reports findings and never edits code.

## Node.js engineer agent

`@agent-node-engineer` builds and fixes the command-line converter and other Node.js code, then runs it to prove it works. Give it a feature, a bug or findings from `@agent-node-reviewer`. It follows the same standards as the reviewer, so change those in `.claude/agents/node-reviewer.md`. It edits files but doesn't commit, push or publish.

## Next.js review agent

`@agent-next-reviewer` reviews the generated app: `components/`, app templates, Next.js and Payload setup, and prototypes. It covers private content, caching, old URLs, SEO, accessibility, visual fidelity and speed. It takes the same targets as `@agent-wp-reviewer`, reports findings and never edits code.

## Next.js engineer agent

`@agent-next-engineer` builds and fixes the generated app, its React components and its Payload setup, then checks them in a production build. Give it a feature, a bug or findings from `@agent-next-reviewer`. It follows the same standards as the reviewer, so change those in `.claude/agents/next-reviewer.md`. It edits files but doesn't commit, push or deploy. Use `@agent-qa` afterwards to check looks and interaction in a browser.

## Demo recordings

The `demo-recording` skill records a browser demo as an MP4 or GIF, with title cards, captions and a visible pointer. Ask for a demo or screen recording, or type `/demo-recording`. It needs Docker. Demo scripts and videos go to `demo-recordings/`, which git ignores.

## External services

Prefer a service's REST API over its MCP server or connector whenever the API is available, meaning the service has one that covers the task and any credentials it needs are already set up. Official command-line tools that call the API, such as `gh`, count as the API.

- Use MCP only when the API isn't available, and say so when you do. Playwright, for example, has no REST API, so the QA agent uses its MCP server.
- Read credentials from environment variables. Never print them or commit them.

## Supported versions

- **Plugin:** PHP 7.4+ and WordPress 6.8+. PHP 8 syntax and functions break it on supported servers, even if they work on yours.
- **Elementor:** 3.35+. Handle both the older data format and the newer one (4.0+). Elementor Pro is untested, so don't call it supported.
- **Converter and generated apps:** Node.js 26, Next.js 16.5, React 19, Payload 3.

## Architecture rules

- The plugin only collects data. Conversion belongs in `converter/`, because many WordPress sites run on low-powered shared hosting.
- The plugin and converter share only the export format. A breaking change to the format needs a new format version.
- Each page builder reader outputs the shared page format. Adding a builder must not require changes to other readers or to `components/`.
- Never drop content silently. Keep anything unsupported as HTML and list it in the conversion report.
- The same export must always produce the same output. No timestamps, random IDs or network-dependent results in generated files.

## Licensing

- Never copy or adapt code from WordPress, Elementor, Divi, WPBakery or other GPL or commercial projects into `format/`, `converter/` or `components/`. Write it from documented behavior.
- Check the license before adding a dependency or borrowing code. MIT code needs its copyright notice kept.

## Security

- Every plugin action that exports data needs a capability check (`manage_options`) and a nonce check.
- Sanitize input, escape output, and use `$wpdb->prepare()` for any query with variables.
- Exports must never contain password hashes, API keys, salts or other secrets.
- Treat export packages as untrusted input in the converter. Validate against the schema, and reject file paths that leave the output folder.

## Clean solutions, few explanations

- Always aim for the clean, long-term solution. Never ship a temporary fix or workaround and justify it in a comment or in the docs. If the clean solution is blocked or out of scope, stop and ask.
- Keep inline comments to a minimum. Make the code clear through naming and structure instead. Comments that tools or licenses require, such as PHPDoc for PHPCS, translator notes and copyright notices, are fine.
- Explain a complex decision in `docs/decisions/<short-topic>.md`, not in the code.
- Write an explanation only when it's absolutely necessary, meaning the code can't be made clear by itself and a reader would likely get it wrong without one. Most changes need none.

## Conventions

- Prefix plugin functions, hooks and options with `nextinator_`. Don't use `wp_`, which can clash with WordPress itself. The text domain is `wp-nextinator`.
- TypeScript runs in strict mode. Avoid `any`.
- Every new widget or block converter needs a small fixture and a test of its output.

## This is a public repository

- Never commit real site exports, client names, domains, emails or credentials. Fixtures must be made up.
- Keep real exports in `site-exports/`, which git ignores.
- Ask before pushing, publishing to npm or releasing to WordPress.org.
