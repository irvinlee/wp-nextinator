import type { Page } from '@/page-format';
import { Blocks } from './blocks';
import { pageCss } from './page-css';

export function SavedPage({ page }: { page: Page }) {
  const css = pageCss(page.nodes, page.breakpoints);
  return (
    <main>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: pageCss rejects unsafe values */}
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <Blocks nodes={page.nodes} />
    </main>
  );
}
