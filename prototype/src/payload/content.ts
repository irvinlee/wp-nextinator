import 'server-only';
import config from '@payload-config';
import { getPayload } from 'payload';
import type { Page } from '@/page-format';
import { listPages } from '@/pages';
import { fromPayload } from './from-payload.ts';

export async function findEditedPage(slug: string): Promise<Page | undefined> {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
    overrideAccess: false,
  });
  const generated = new Set(listPages().map(({ path }) => path));
  return docs[0] && fromPayload(docs[0], (href) => generated.has(href));
}
