import { join } from 'node:path';
import type { CollectionConfig } from 'payload';
import { blocksField } from './blocks.ts';
import { DATA_FOLDER } from './data-folder.ts';

/** Every saved page is public, because the prototype has no drafts. */
const anyone = () => true;

export const Pages: CollectionConfig = {
  slug: 'pages',
  access: { read: anyone },
  admin: { useAsTitle: 'title', preview: ({ slug }) => `/edited/${slug}/` },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, admin: { position: 'sidebar' } },
    { name: 'site', type: 'text', required: true, admin: { hidden: true } },
    { name: 'breakpoints', type: 'json', required: true, admin: { hidden: true } },
    blocksField('content', 'Page content'),
  ],
};

export const Media: CollectionConfig = {
  slug: 'media',
  access: { read: anyone },
  upload: {
    staticDir: join(DATA_FOLDER, 'media'),
    mimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/avif'],
  },
  fields: [],
};

export const Users: CollectionConfig = { slug: 'users', auth: true, admin: { useAsTitle: 'email' }, fields: [] };
