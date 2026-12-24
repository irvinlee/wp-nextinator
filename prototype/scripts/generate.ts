import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { generatedFiles } from '../src/convert/output.ts';
import { convertSavedSites } from '../src/convert/saved-sites.ts';

const root = join(import.meta.dirname, '..');
const sites = convertSavedSites();

const missing = sites
  .flatMap((site) => [...site.images.keys()])
  .filter((path) => !existsSync(join(root, 'public', path)));
if (missing.length > 0) {
  throw new Error(`Run "pnpm copy-images" first. Missing in public/: ${missing.join(', ')}`);
}

const folder = join(root, 'src/generated');
mkdirSync(folder, { recursive: true });
for (const [name, content] of Object.entries(generatedFiles(sites))) writeFileSync(join(folder, name), content);

for (const site of sites) {
  console.log(
    `${site.name}: ${site.pages.length} pages, ${site.drafts.length} drafts left out, ${site.report.length} notes`,
  );
}
