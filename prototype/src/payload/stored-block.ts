import type {
  ButtonBlock,
  DividerBlock,
  HeadingBlock,
  IconListBlock,
  ImageBlock,
  InnerUnconvertedBlock,
  Section1Block,
  TabsBlock,
  TextBlock,
  UnconvertedBlock,
} from './payload-types.ts';

type Children = { children?: StoredBlock[] | null };

export interface StoredSection extends Omit<Section1Block, 'children' | 'blockType'>, Children {
  blockType: `section-${number}` | `inner-section-${number}`;
}

interface StoredUnconverted extends Omit<UnconvertedBlock, 'children'>, Children {}

interface StoredTabs extends Omit<TabsBlock, 'items'> {
  items?: ({ label?: string | null; id?: string | null } & Children)[] | null;
}

type OtherBlock =
  | HeadingBlock
  | TextBlock
  | ImageBlock
  | ButtonBlock
  | DividerBlock
  | IconListBlock
  | StoredTabs
  | StoredUnconverted
  | InnerUnconvertedBlock;

/** The generated types have one type for every level of sections. */
export type StoredBlock = StoredSection | OtherBlock;

export type StoredLink = HeadingBlock['link'];
export type StoredRichText = NonNullable<TextBlock['richText']>;

export function isSection(block: StoredBlock): block is StoredSection {
  return /^(inner-)?section-\d+$/.test(block.blockType);
}
