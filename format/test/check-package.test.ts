import { cp, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { checkPackage } from '../src/check-package.ts';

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
    () => edit('pages/10.json', (page) => (page.saved.html = '../secret.html')),
    [
      'pages/10.json: saved.html can\'t be "../secret.html". Expected: The HTML between the header and the footer.',
      'pages/10.json: saved.html refers to "../secret.html", which isn\'t in the package',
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
])('rejects %s', async (_name, breakPackage, expected) => {
  await breakPackage();
  const problems = await checkPackage(folder);
  expect(problems.map(({ file, field, message }) => `${file}: ${field ? `${field} ` : ''}${message}`)).toEqual(
    expected,
  );
});
