import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** The values of a site's CSS variables, from the generated theme. */
export function cssVariablesOf(site: string): Map<string, string> {
  const theme = readFileSync(resolve('src/generated/theme.css'), 'utf8');
  const rules = theme.split(`[data-site="${site}"] {`)[1]?.split('}')[0] ?? '';
  return new Map([...rules.matchAll(/(--[\w-]+): ([^;]+);/g)].map(([, name = '', value = '']) => [name, value]));
}
