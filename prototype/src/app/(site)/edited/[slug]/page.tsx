import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { cache } from 'react';
import { SavedPage } from '@/components/saved-page';
import { findEditedPage } from '@/payload/content';

type Props = { params: Promise<{ slug: string }> };

const findPage = cache(async (slug: string) => {
  await connection();
  return (await findEditedPage(slug)) ?? notFound();
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await findPage((await params).slug);
  return { title: `${page.title} (Payload)` };
}

export default async function EditedPage({ params }: Props) {
  const page = await findPage((await params).slug);
  return (
    <div data-site={page.site}>
      <SavedPage page={page} />
    </div>
  );
}
