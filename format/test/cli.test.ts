import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { expect, test } from 'vitest';

const FORMAT = join(import.meta.dirname, '..');
const run = (...options: string[]) =>
  spawnSync(process.execPath, [join(FORMAT, 'src/cli.ts'), ...options], { encoding: 'utf8' });

test('succeeds for a correct package', () => {
  expect(run(join(FORMAT, 'sample'))).toMatchObject({ status: 0, stdout: '', stderr: 'The package is correct.\n' });
});

test('fails for a folder that is not a package', () => {
  expect(run(join(FORMAT, 'src'))).toMatchObject({ status: 1, stdout: 'manifest.json: is missing\n' });
});

test.each([[[]], [['one', 'two']], [['--unknown']], [['no-such-folder']]])('explains wrong use: %j', (options) => {
  const { status, stdout, stderr } = run(...options);
  expect({ status, stdout }).toEqual({ status: 2, stdout: '' });
  expect(stderr).toMatch(/Usage: |isn't a folder/);
});
