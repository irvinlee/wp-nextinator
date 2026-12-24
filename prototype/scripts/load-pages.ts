import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import config from '@payload-config';
import { getPayload } from 'payload';
import { childrenOf, type ImageFile, type PageNode } from '../src/page-format.ts';
import { listPages } from '../src/pages.ts';
import { cssVariablesOf } from '../src/payload/css-variables.ts';
import { DATA_FOLDER } from '../src/payload/data-folder.ts';
import { toPayload } from '../src/payload/to-payload.ts';
import { formattedText } from '../test/formatted-text.ts';

const PAGES = ['/new/our-menu/', '/new/catering/'];
const EDITOR = 'editor@example.com';

const converted = PAGES.map((path) => {
  const page = listPages().find((candidate) => candidate.path === path);
  if (!page) throw new Error(`${path} isn't in src/generated/pages.json.`);
  return page;
});

const password = process.env.EDITOR_PASSWORD;
if (!password) throw new Error('Copy .env.example to .env and set EDITOR_PASSWORD first.');

mkdirSync(DATA_FOLDER, { recursive: true });
const payload = await getPayload({ config });
for (const collection of ['pages', 'media', 'users'] as const) {
  await payload.delete({ collection, where: { id: { exists: true } } });
}
await payload.create({ collection: 'users', data: { email: EDITOR, password } });

function imagesIn(nodes: PageNode[]): ImageFile[] {
  return nodes.flatMap((node) => [
    ...(node.type === 'image' && node.image ? [node.image] : []),
    ...imagesIn(childrenOf(node)),
  ]);
}

const uploads = new Map<string, number>();

async function upload(image: ImageFile) {
  if (uploads.has(image.src)) return;
  const filePath = join(import.meta.dirname, '../public', image.src);
  const { id } = await payload.create({ collection: 'media', data: {}, filePath });
  uploads.set(image.src, id);
}

for (const page of [...converted, formattedText]) {
  for (const image of imagesIn(page.nodes)) await upload(image);
  const data = await toPayload(page, payload.config, {
    findImage: ({ src }) => uploads.get(src) ?? null,
    cssVariables: cssVariablesOf(page.site),
  });
  await payload.create({ collection: 'pages', data });
  console.log(`${page.path} -> /edited/${page.slug}/`);
}
