import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { SavedPage } from '../src/components/saved-page';
import { convertedElementIds, savedElementIds } from '../src/convert/convert.ts';
import { generatedFiles } from '../src/convert/output.ts';
import { convertSavedSites } from '../src/convert/saved-sites.ts';
import { isJson, type Json } from '../src/convert/values.ts';
import { expectedOn, shownIn } from './expected.ts';

const SAVED = join(import.meta.dirname, '../../dev/test-sites/elementor-data');
const sites = convertSavedSites();

const pages = sites.flatMap((site) =>
  [...site.pages, ...site.drafts].map((page) => ({ name: `${page.site}/${page.slug}`, page })),
);

function savedElements(site: string, slug: string): Json[] {
  return JSON.parse(readFileSync(join(SAVED, site, 'pages', `${slug}.json`), 'utf8')).elements;
}

const TEXT_KEYS = ['title', 'editor', 'text', 'paragraph', 'tab_title', 'tab_content', 'caption'];

function savedTexts(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(savedTexts);
  if (!isJson(value)) return [];
  return Object.entries(value).flatMap(([key, entry]) => {
    const text = isJson(entry) && entry.$$type === 'escaped-html' ? entry.value : entry;
    return TEXT_KEYS.includes(key) && typeof text === 'string' ? [plain(text)] : savedTexts(entry);
  });
}

function plain(html: string): string {
  return html
    .replace(/<style>.*?<\/style>/gs, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;|\u2019/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

describe.each(pages)('$name', ({ page }) => {
  test('shows every link, image, icon, tag, color and layout value', () => {
    const saved = JSON.parse(readFileSync(join(SAVED, page.site, 'site.json'), 'utf8'));
    const expected = expectedOn(savedElements(page.site, page.slug), page.site, saved);
    const shown = shownIn(renderToStaticMarkup(<SavedPage page={page} />), expected);
    expect(expected.css.length + expected.tags.length).toBeGreaterThan(0);
    expect({ ...shown, links: shown.links.sort() }).toEqual({ ...expected, links: expected.links.sort() });
  });

  test('keeps every element', () => {
    const saved = savedElementIds(savedElements(page.site, page.slug));
    expect(saved.length).toBeGreaterThan(0);
    expect(convertedElementIds(page.nodes)).toEqual(expect.arrayContaining(saved));
  });

  test('shows every text', () => {
    const texts = savedTexts(savedElements(page.site, page.slug));
    const shown = plain(renderToStaticMarkup(<SavedPage page={page} />));
    expect(texts.length).toBeGreaterThan(0);
    for (const text of texts) expect(shown).toContain(text);
  });
});

test('every element on the test pages has a component', () => {
  expect(sites.flatMap((site) => site.widgets).filter((widget) => !widget.converted)).toEqual([]);
});

test('the only settings, links or pages left out are the known ones', () => {
  expect(sites.flatMap((site) => site.report).map(({ site, page, kind }) => `${site}/${page} ${kind}`)).toEqual([
    'new/our-menu link',
    'new/seasonal-specials page',
    'old/our-menu link',
    'old/seasonal-specials page',
  ]);
});

test('the same input gives the same files, and the saved files are up to date', () => {
  const files = generatedFiles(sites);
  expect(generatedFiles(convertSavedSites())).toEqual(files);
  for (const [name, content] of Object.entries(files)) {
    expect(readFileSync(join(import.meta.dirname, '../src/generated', name), 'utf8')).toBe(content);
  }
});

test('drafts and WordPress addresses stay out of the generated pages', () => {
  const pagesJson = generatedFiles(sites)['pages.json'];
  expect(pagesJson).not.toMatch(/seasonal.specials|Not ready yet/i);
  expect(pagesJson).not.toContain('localhost');
});
