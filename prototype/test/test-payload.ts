import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { sqliteAdapter } from '@payloadcms/db-sqlite';
import { getPayload } from 'payload';
import { childrenOf, type PageNode } from '../src/page-format.ts';
import type { Page } from '../src/payload/payload-types.ts';
import type { PageData } from '../src/payload/to-payload.ts';
import appConfig from '../src/payload.config.ts';

export type TestPayload = Awaited<ReturnType<typeof startPayload>>;

/** Payload with the app's own fields, and an empty database and upload folder that `stop` removes. */
export async function startPayload() {
  const folder = mkdtempSync(join(tmpdir(), 'payload-test-'));
  const config = await appConfig;
  const media = config.collections.find(({ slug }) => slug === 'media');
  if (!media) throw new Error('No media collection.');
  media.upload.staticDir = join(folder, 'media');
  config.secret = 'only-for-tests';
  config.db = {
    allowIDOnCreate: false,
    name: 'sqlite',
    ...sqliteAdapter({ client: { url: `file:${join(folder, 'content.db')}` }, blocksAsJSON: true }),
  };
  const payload = await getPayload({ config });
  const uploads = new Map<string, { id: number; url: string }>();

  async function uploadImagesOf(nodes: PageNode[]) {
    for (const node of nodes) {
      if (node.type === 'image' && node.image && !uploads.has(node.image.src)) {
        const filePath = join(resolve('public'), node.image.src);
        const { id, url } = await payload.create({ collection: 'media', data: {}, filePath });
        uploads.set(node.image.src, { id, url: url ?? '' });
      }
      await uploadImagesOf(childrenOf(node));
    }
  }

  let count = 0;
  return {
    config: payload.config,
    uploadImagesOf,
    uploadOf: (src: string) => uploads.get(src)?.id ?? null,
    sourceOf: (url: string) => [...uploads].find(([, upload]) => upload.url === url)?.[0] ?? url,
    savePage(data: PageData) {
      count += 1;
      return payload.create({ collection: 'pages', data: { ...data, slug: `${data.slug}-${count}` }, depth: 0 });
    },
    changePage: (id: number, data: Partial<Page>) => payload.update({ collection: 'pages', id, data, depth: 0 }),
    readPage: (id: number) => payload.findByID({ collection: 'pages', id, depth: 1 }),
    async stop() {
      await payload.destroy();
      rmSync(folder, { recursive: true });
    },
  };
}
