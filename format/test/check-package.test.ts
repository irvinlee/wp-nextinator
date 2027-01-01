import { chmod, cp, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { checkPackage, describeProblem } from '../src/check-package.ts';

const SAMPLE = join(import.meta.dirname, '../sample');

let folder: string;

beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), 'wpn-package-'));
  await cp(SAMPLE, folder, { recursive: true });
});

afterEach(() => rm(folder, { recursive: true }));

// biome-ignore lint/suspicious/noExplicitAny: each test breaks a different part of the JSON
async function edit(file: string, change: (data: any) => void): Promise<void> {
  const data = JSON.parse(await readFile(join(folder, file), 'utf8'));
  change(data);
  await writeFile(join(folder, file), JSON.stringify(data));
}

const remove = (file: string) => rm(join(folder, file));
const write = (file: string, contents: string | Uint8Array) => writeFile(join(folder, file), contents);

test('accepts the sample package', async () => {
  expect(await checkPackage(folder)).toEqual([]);
});

test.each<[string, () => Promise<void>, string[]]>([
  ['no manifest', () => remove('manifest.json'), ['manifest.json: is missing']],
  [
    'a newer format',
    () =>
      edit('manifest.json', (manifest) => {
        manifest.formatVersion = 2;
        manifest.somethingNew = true;
      }),
    ['manifest.json: formatVersion is 2, but this version of wp-nextinator only reads 1'],
  ],
  ['a missing field', () => edit('posts/30.json', (post) => delete post.slug), ['posts/30.json: slug is missing']],
  [
    'an unknown field',
    () => edit('posts/30.json', (post) => (post.mood = 'happy')),
    ["posts/30.json: mood isn't part of the format"],
  ],
  [
    'an unknown field deep inside a menu',
    () => edit('menus/5.json', (menu) => (menu.items[0].children[0].icon = 'cake')),
    ["menus/5.json: items[0].children[0].icon isn't part of the format"],
  ],
  [
    'the wrong type',
    () => edit('pages/11.json', (page) => (page.order = '1')),
    ['pages/11.json: order must be integer, but is "1"'],
  ],
  [
    'an unknown status',
    () => edit('elementor-templates/50.json', (template) => (template.status = 'trash')),
    ['elementor-templates/50.json: status must be one of publish, future, draft, pending, private, but is "trash"'],
  ],
  [
    'a time without a time zone',
    () => edit('posts/30.json', (post) => (post.publishedAt = '2026-02-14 08:00:00')),
    [
      'posts/30.json: publishedAt can\'t be "2026-02-14 08:00:00". Expected: A time in UTC, such as `2026-03-01T08:00:00Z`.',
    ],
  ],
  [
    'an author who is not in the package',
    () => edit('posts/30.json', (post) => (post.author = 99)),
    ["posts/30.json: author refers to author 99, but authors/99.json isn't in the package"],
  ],
  [
    'a menu link to a page that is not in the package',
    () => edit('menus/5.json', (menu) => (menu.items[0].children[0].item.id = 99)),
    ["menus/5.json: items[0].children[0].item refers to page 99, but pages/99.json isn't in the package"],
  ],
  [
    'a lost picture',
    () => remove('files/20.png'),
    [
      'assets.json: [1].file refers to "files/20.png", which isn\'t in the package',
      'media/20.json: file refers to "files/20.png", which isn\'t in the package',
    ],
  ],
  [
    'a picture that was cut off',
    () => write('files/21.png', new Uint8Array(10)),
    ['media/21.json: bytes is 136, but files/21.png has 10'],
  ],
  [
    'a path that leaves the package',
    () => edit('pages/10.json', (page) => (page.saved.html[0] = '../secret.html')),
    [
      'pages/10.json: saved.html[0] can\'t be "../secret.html". Expected: The HTML of one numbered page.',
      'pages/10.json: saved.html[0] refers to "../secret.html", which isn\'t in the package',
      "saved/pages/10.html: isn't part of the format, and nothing in the package refers to it",
    ],
  ],
  [
    'a link on the disk',
    () => symlink('/etc/hostname', join(folder, 'files/9.txt')),
    ['files/9.txt: is a link or a special file. Packages can only hold normal files'],
  ],
  [
    'a lost post',
    () => remove('posts/30.json'),
    [
      'manifest.json: counts.posts.publish is 2, but the package has 1',
      "saved/pages/30-2.html: isn't part of the format, and nothing in the package refers to it",
      "saved/pages/30.html: isn't part of the format, and nothing in the package refers to it",
    ],
  ],
  [
    'a file named after another item',
    () => edit('tags/4.json', (tag) => (tag.id = 7)),
    ['tags/4.json: id is 7, but the file is named 4.json'],
  ],
  ['no Elementor design on an Elementor site', () => remove('elementor.json'), ['elementor.json: is missing']],
  [
    'an unknown file',
    () => write('notes.txt', 'Hello'),
    ["notes.txt: isn't part of the format, and nothing in the package refers to it"],
  ],
  [
    'text that is not UTF-8',
    () => write('site.json', new Uint8Array([0x7b, 0x22, 0xff, 0x22, 0x7d])),
    [expect.stringMatching(/^site\.json: isn't valid JSON in UTF-8: /)],
  ],
  [
    'JSON that was cut off',
    () => write('site.json', '{"url": "https'),
    [expect.stringMatching(/^site\.json: isn't valid JSON in UTF-8: /)],
  ],
  [
    'a menu that is nested too deeply',
    () => write('menus/5.json', `${'['.repeat(100_000)}${']'.repeat(100_000)}`),
    [
      'menus/5.json: is nested too deeply. The limit is 512 levels',
      'manifest.json: counts.menus is 1, but the package has 0',
    ],
  ],
  [
    'text that could control the terminal',
    () => edit('site.json', (site) => (site['\u001b[2J\u202e\n'] = true)),
    ["site.json: \\u{1b}[2J\\u{202e}\\u{a} isn't part of the format"],
  ],
  [
    'a draft with a public address',
    () => edit('pages/14.json', (page) => (page.path = '/winter-menu/')),
    ['pages/14.json: path must be null, because the status is "draft"'],
  ],
  [
    'an old address of a draft',
    () => edit('posts/33.json', (post) => (post.oldPaths = ['/rye/'])),
    ['posts/33.json: oldPaths must be empty, because there is no path to redirect to'],
  ],
  [
    'lost content that no problem explains',
    async () => {
      await write('problems.json', '[]');
      await edit('pages/12.json', (page) => (page.path = null));
    },
    [
      'media/22.json: file is null, but problems.json has no missing-file or unreadable-file problem for this item',
      'pages/12.json: path is null, but problems.json has no address-taken problem for this item',
      'posts/33.json: saved is null, but problems.json has no page-not-saved problem for this item',
    ],
  ],
  [
    'design files that the site does not use',
    () =>
      edit('manifest.json', ({ software }) => {
        software.isBlockTheme = false;
        software.pageBuilders = [];
      }),
    [
      "elementor.json: shouldn't be here, because manifest.json says that the site doesn't use it",
      "block-theme.json: shouldn't be here, because manifest.json says that the site doesn't use it",
    ],
  ],
  [
    'a numbered page that was not saved',
    () => edit('pages/12.json', (page) => (page.pageCount = 2)),
    ['pages/12.json: pageCount is 2, but saved.html has 1'],
  ],
  [
    'two items with the same address',
    async () => {
      await edit('pages/12.json', (page) => (page.path = '/catering/'));
      await edit('posts/30.json', (post) => (post.oldPaths = ['/2026/']));
    },
    [
      'pages/12.json: path is "/catering/", which pages/11.json already has',
      'posts/30.json: oldPaths[0] is "/2026/", which archives.json already has',
    ],
  ],
  [
    'an address listed twice',
    () => edit('assets.json', (assets) => (assets[1].url = assets[0].url)),
    ['assets.json: [1].url is the same as [0].url'],
  ],
  [
    'pages that are each other’s parent',
    () => edit('pages/11.json', (page) => (page.parent = 12)),
    ['pages/11.json: parent leads back to this item'],
  ],
  [
    'a date that does not exist',
    () => edit('posts/30.json', (post) => (post.publishedAt = '2026-02-31T08:00:00Z')),
    [expect.stringMatching(/^posts\/30\.json: publishedAt can't be "2026-02-31T08:00:00Z"/)],
  ],
])('rejects %s', async (_name, breakPackage, expected) => {
  await breakPackage();
  const problems = await checkPackage(folder);
  expect(problems.map(describeProblem)).toEqual(expected);
});

test.each(['/\\evil.example/', '//evil.example/', '/a/../b/', '/..', '/%2e%2E/x', '/./', '/a b/', 'about/'])(
  'rejects the address %s',
  async (path) => {
    await edit('pages/11.json', (page) => (page.path = path));
    expect(await checkPackage(folder)).toMatchObject([{ file: 'pages/11.json', field: 'path' }]);
  },
);

test.each(['/', '/?p=12', '/v1.0/', '/.well-known/', '/caf%C3%A9/...', '/a?b=/../'])(
  'accepts the address %s',
  async (path) => {
    await edit('pages/10.json', (page) => (page.path = path));
    expect(await checkPackage(folder)).toEqual([]);
  },
);

test.each(['con', 'loaf-150x100', '20_1', '0'])('rejects the file name %s', async (name) => {
  await edit('assets.json', (assets) => (assets[0].file = `saved/assets/${name}.png`));
  expect(await checkPackage(folder)).toContainEqual(
    expect.objectContaining({ field: '[0].file', message: expect.stringMatching(/^can't be /) }),
  );
});

test.skipIf(process.getuid?.() === 0 || process.platform === 'win32')(
  'reports what it has no permission to read',
  async () => {
    await chmod(join(folder, 'site.json'), 0);
    await chmod(join(folder, 'tags'), 0);
    const problems = (await checkPackage(folder)).map(describeProblem);
    await chmod(join(folder, 'tags'), 0o755);
    expect(problems).toContain("site.json: can't be read: EACCES");
    expect(problems).toContain("tags/: can't be read: EACCES");
  },
);
