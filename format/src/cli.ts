import { stat } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { checkPackage } from './check-package.ts';

const USAGE = `Checks an unpacked wp-nextinator export package.

Usage: pnpm check-package <folder>`;

process.exitCode = await run();

async function run(): Promise<number> {
  let folder: string | undefined;
  try {
    const { values, positionals } = parseArgs({
      allowPositionals: true,
      options: { help: { type: 'boolean', short: 'h' } },
    });
    if (values.help) {
      console.log(USAGE);
      return 0;
    }
    if (positionals.length === 1) folder = positionals[0];
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
  }
  if (!folder) {
    console.error(USAGE);
    return 2;
  }
  if (!(await stat(folder).catch(() => undefined))?.isDirectory()) {
    console.error(`${folder} isn't a folder. Unpack the package first, and pass the folder.`);
    return 2;
  }

  const problems = await checkPackage(folder);
  for (const { file, field, message } of problems) console.log(`${file}: ${field ? `${field} ` : ''}${message}`);
  console.error(problems.length ? `\nProblems found: ${problems.length}` : 'The package is correct.');
  return problems.length ? 1 : 0;
}
