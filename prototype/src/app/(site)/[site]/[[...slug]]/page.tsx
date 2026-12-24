import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SavedPage } from '@/components/saved-page';
import { listPages } from '@/pages';

type Props = { params: Promise<{ site: string; slug?: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return listPages().map(({ path }) => {
    const [site = '', ...slug] = path.split('/').filter(Boolean);
    return { site, slug };
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await findPage(params);
  return { title: `${page.title} (${page.site} site)` };
}

export default async function Page({ params }: Props) {
  const page = await findPage(params);
  return (
    <div data-site={page.site}>
      <SavedPage page={page} />
    </div>
  );
}

async function findPage(params: Props['params']) {
  const { site, slug = [] } = await params;
  const path = `/${[site, ...slug].join('/')}/`;
  return listPages().find((page) => page.path === path) ?? notFound();
}
