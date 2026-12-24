import pages from './generated/pages.json';
import type { Page } from './page-format';

export function listPages(): Page[] {
  return pages as Page[];
}
