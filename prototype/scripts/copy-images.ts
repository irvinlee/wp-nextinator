import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { convertSavedSites } from '../src/convert/saved-sites.ts';

const publicFolder = join(import.meta.dirname, '../public');

for (const [path, address] of convertSavedSites().flatMap((site) => [...site.images])) {
  const url = new URL(address);
  if (process.env.WORDPRESS_HOST) url.hostname = process.env.WORDPRESS_HOST;
  const response = await fetch(url);
  const type = response.headers.get('content-type') ?? '';
  if (!response.ok || !type.startsWith('image/')) {
    throw new Error(`${url} answered ${response.status} ${type}. Are the test sites running?`);
  }
  const file = join(publicFolder, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, Buffer.from(await response.arrayBuffer()));
  console.log(path);
}
