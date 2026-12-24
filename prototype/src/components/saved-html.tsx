import type { HeadingTag } from '@/page-format';

type Props = { tag?: HeadingTag | 'figcaption'; className?: string; html: string };

export function SavedHtml({ tag: Tag = 'span', className, html }: Props) {
  // biome-ignore lint/security/noDangerouslySetInnerHtml: cleaned by cleanHtml when the page was generated
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
