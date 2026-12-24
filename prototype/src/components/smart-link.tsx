import Link from 'next/link';
import type { ReactNode } from 'react';
import type { LinkTarget } from '@/page-format';

type Props = { link: LinkTarget | undefined; className?: string; children: ReactNode };

/** A link when there is somewhere to go, otherwise plain content. */
export function SmartLink({ link, className, children }: Props) {
  if (!link) return className ? <span className={className}>{children}</span> : children;

  const rel = [link.newTab && 'noopener', link.nofollow && 'nofollow'].filter(Boolean).join(' ');
  const attributes = { className, ...(link.newTab && { target: '_blank' }), ...(rel && { rel }) };
  return link.isGeneratedPage ? (
    <Link href={link.href} {...attributes}>
      {children}
    </Link>
  ) : (
    <a href={link.href} {...attributes}>
      {children}
    </a>
  );
}
