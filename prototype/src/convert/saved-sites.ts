import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type ConvertedSite, convertSite } from './convert.ts';

const SAVED_SITES = join(import.meta.dirname, '../../../dev/test-sites/elementor-data');

export function convertSavedSites(folder = SAVED_SITES): ConvertedSite[] {
  const readJson = (...path: string[]) => JSON.parse(readFileSync(join(folder, ...path), 'utf8'));
  return readdirSync(folder)
    .sort()
    .map((name) => {
      const files = readdirSync(join(folder, name, 'pages')).sort();
      const pages = files.map((file) => readJson(name, 'pages', file));
      return convertSite(name, readJson(name, 'site.json'), pages);
    });
}
