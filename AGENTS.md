# wp-nextinator

Turns a WordPress site into a Next.js app. A PHP plugin exports the site as one package, and a Node.js command converts that package into a Next.js and Payload project.

**Status: planning.** Only `dev/test-sites/` and `dev/qa/` exist so far. The rest of the layout and commands below are targets. If a folder or script doesn't exist, say so and don't assume it works. Update this file in the same change that creates or renames one.

## Layout

| Folder | Contents | License |
| --- | --- | --- |
| `plugin/` | WordPress export plugin (PHP) | GPL-2.0-or-later |
| `format/` | Versioned JSON Schema for the export package | MIT |
| `converter/` | Command-line converter (TypeScript) | MIT |
| `components/` | React components copied into generated apps | MIT |
| `dev/test-sites/` | Docker Compose setup and made-up content for two local WordPress + Elementor test sites (exists) | MIT |
| `dev/qa/` | Playwright browser launcher for the QA agent in `.claude/agents/qa.md` (exists) | MIT |

## Commands

```bash
pnpm install
pnpm test                    # all TypeScript tests
pnpm test path/to/file       # one test file
pnpm typecheck
pnpm lint

# Run these from plugin/
composer install
composer lint                # PHPCS: WordPress standard, plus PHP 7.4 compatibility
composer test                # PHPUnit

# Local test sites (needs Docker), from dev/test-sites/. See its README.md.
./setup.sh                   # start both sites, install WordPress and Elementor, create test content
```

Before saying a change is done, run the tests, type check and lint for each part you touched, and report the real results.

## QA agent

`@agent-qa` checks behavior in a real browser and reports pass or fail. Give it a Jira ticket (`@agent-qa WPN-7`) or a description (`@agent-qa check that the tabs on /our-menu/ switch`). It needs Docker, and the Atlassian connector for tickets. Playwright runs in a container, so there is nothing else to install. Screenshots go to `qa-results/`, which git ignores.

## WordPress review agent

`@agent-wp-reviewer` reviews PHP and WordPress changes for security, data handling, compatibility, performance and WordPress.org rules. With no target it reviews the current branch, including uncommitted work. It also takes a file, commit, branch or PR number. It reports findings and never edits code. It checks claims against the WordPress and Elementor source in the local test sites, so it works best with them running.

## WordPress engineer agent

`@agent-wp-engineer` writes and fixes PHP and WordPress code, then tests it on the local test sites. Give it a feature, a bug or findings from `@agent-wp-reviewer`. It follows the same standards as the reviewer, so change those in `.claude/agents/wp-reviewer.md`. It edits files and can rerun `setup.sh`, but doesn't commit or push.

## Supported versions

- **Plugin:** PHP 7.4+ and WordPress 6.8+. PHP 8 syntax and functions break it on supported servers, even if they work on yours.
- **Elementor:** 3.35+. Handle both the older data format and the newer one (4.0+).
- **Converter and generated apps:** Node.js 24, Next.js 16.5, React 19, Payload 3.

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

## Conventions

- Prefix plugin functions, hooks and options with `nextinator_`. Don't use `wp_`, which can clash with WordPress itself. The text domain is `wp-nextinator`.
- TypeScript runs in strict mode. Avoid `any`.
- Every new widget or block converter needs a small fixture and a test of its output.

## This is a public repository

- Never commit real site exports, client names, domains, emails or credentials. Fixtures must be made up.
- Keep real exports in `site-exports/`, which git ignores.
- Ask before pushing, publishing to npm or releasing to WordPress.org.
