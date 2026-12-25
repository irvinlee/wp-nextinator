import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

describe.each(['format', 'converter', 'components'])('%s/', (folder) => {
  test('has the same MIT license as the repository', () => {
    expect(read(`${folder}/LICENSE`)).toBe(read('LICENSE'));
  });

  test('declares MIT in package.json', () => {
    expect(JSON.parse(read(`${folder}/package.json`))).toMatchObject({ license: 'MIT' });
  });
});

describe('plugin/', () => {
  test('has the GPL version 2 text', () => {
    expect(read('plugin/LICENSE')).toMatch(/^\s*GNU GENERAL PUBLIC LICENSE\s+Version 2, June 1991/);
  });

  test('declares GPL-2.0-or-later in composer.json and the plugin header', () => {
    expect(JSON.parse(read('plugin/composer.json'))).toMatchObject({ license: 'GPL-2.0-or-later' });
    expect(read('plugin/wp-nextinator.php')).toMatch(/^ \* License: +GPL-2\.0-or-later$/m);
  });
});
