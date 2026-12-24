import { join, resolve } from 'node:path';
import { sqliteAdapter } from '@payloadcms/db-sqlite';
import { buildConfig } from 'payload';
import { blocks } from './payload/blocks.ts';
import { Media, Pages, Users } from './payload/collections.ts';
import { DATA_FOLDER } from './payload/data-folder.ts';
import { editor } from './payload/rich-text.ts';

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET ?? '',
  admin: { user: Users.slug, avatar: 'default', importMap: { baseDir: resolve('src') } },
  blocks,
  collections: [Pages, Media, Users],
  editor,
  db: sqliteAdapter({
    client: { url: `file:${join(DATA_FOLDER, 'content.db')}` },
    blocksAsJSON: true,
  }),
  graphQL: { disable: true },
  telemetry: false,
  typescript: { outputFile: resolve('src/payload/payload-types.ts') },
});
