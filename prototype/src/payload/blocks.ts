import type { Block, BlockSlug, BlocksField, Field, GroupField } from 'payload';
import { ICONS } from '../components/icons.ts';
import { checkAddress } from './address.ts';

/** What the converter read and an editor doesn't see: styles, HTML tag and hidden screens. */
const look: Field = {
  name: 'look',
  type: 'json',
  admin: { hidden: true },
  jsonSchema: {
    uri: 'a://wp-nextinator/look.json',
    fileMatch: ['a://wp-nextinator/look.json'],
    schema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        tag: {
          type: 'string',
          enum: [
            ...['div', 'section', 'header', 'footer', 'main', 'article', 'aside', 'nav'],
            ...['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span', 'p'],
          ],
        },
        source: { type: 'string' },
        inline: { type: 'boolean' },
        hiddenOn: { type: 'array', items: { type: 'string', enum: ['desktop', 'tablet', 'mobile'] } },
        styles: { type: 'object' },
      },
    },
  },
};

/** Text without markup is a plain field. Anything else keeps its HTML in a second field, shown only when used. */
function plainText(label: string): Field[] {
  return [
    { name: 'text', type: 'text', label, admin: { condition: (_, block) => !block.html } },
    {
      name: 'html',
      type: 'textarea',
      label: `${label} (HTML)`,
      admin: { condition: (_, block) => Boolean(block.html) },
    },
  ];
}

/** `inner` is the content of tabs and of parts of the old site, which can't hold further tabs or parts with content. */
export type Area = 'page' | 'inner';

/** Payload can't open a page whose blocks may contain themselves, so every level of sections is a block of its own. */
export const LEVELS = 12;

const link: GroupField = {
  name: 'link',
  type: 'group',
  fields: [
    { name: 'href', type: 'text', label: 'Address', validate: checkAddress },
    { name: 'newTab', type: 'checkbox', label: 'Open in a new tab' },
    { name: 'nofollow', type: 'checkbox', label: 'Tell search engines not to follow it' },
  ],
};

/** An alt text left over from the previous image would describe the wrong picture. */
const alt: Field = {
  name: 'alt',
  type: 'text',
  label: 'Alt text (describes the image for people who cannot see it)',
  hooks: {
    beforeChange: [
      ({ value, previousValue, siblingData, previousSiblingDoc }) =>
        previousSiblingDoc?.image && siblingData.image !== previousSiblingDoc.image && value === previousValue
          ? ''
          : value,
    ],
  },
};

function block(slug: string, label: string, plural: string, fields: Field[]): Block {
  return {
    slug,
    interfaceName: `${slug.replace(/(^|-)(.)/g, (_, __, letter) => letter.toUpperCase())}Block`,
    labels: { singular: label, plural },
    fields: [...fields, look],
  };
}

const contentBlocks: Block[] = [
  block('heading', 'Heading', 'Headings', [...plainText('Heading'), link]),
  block('text', 'Text', 'Texts', [
    { name: 'richText', type: 'richText', label: 'Text', admin: { condition: (_, block) => !block.html } },
    { name: 'html', type: 'textarea', label: 'Text (HTML)', admin: { condition: (_, block) => Boolean(block.html) } },
    link,
  ]),
  block('image', 'Image', 'Images', [
    { name: 'image', type: 'upload', relationTo: 'media' },
    alt,
    ...plainText('Caption'),
    link,
  ]),
  block('button', 'Button', 'Buttons', [...plainText('Button text'), link]),
  block('divider', 'Divider', 'Dividers', []),
  block('icon-list', 'Icon list', 'Icon lists', [
    {
      name: 'items',
      type: 'array',
      labels: { singular: 'Item', plural: 'Items' },
      fields: [
        ...plainText('Text'),
        { name: 'icon', type: 'select', options: Object.keys(ICONS), defaultValue: Object.keys(ICONS)[0] },
        link,
      ],
    },
  ]),
];

const tabsBlock = block('tabs', 'Tabs', 'Tabs', [
  {
    name: 'items',
    type: 'array',
    label: 'Tabs',
    labels: { singular: 'Tab', plural: 'Tabs' },
    fields: [{ name: 'label', type: 'text' }, blocksField('children', 'Inside this tab', 'inner', 1)],
  },
]);

const oldPart = (slug: string, inside: Field[]) =>
  block(slug, 'Part of the old site', 'Parts of the old site', [
    { name: 'html', type: 'textarea', label: 'HTML' },
    ...inside,
  ]);

export function sectionSlug(area: Area, level: number) {
  return area === 'page' ? (`section-${level}` as const) : (`inner-section-${level}` as const);
}

const sections = (['page', 'inner'] as const).flatMap((area) =>
  Array.from({ length: LEVELS }, (_, index) =>
    block(sectionSlug(area, index + 1), 'Section', 'Sections', [
      blocksField('children', 'Inside this section', area, index + 2),
    ]),
  ),
);

export const blocks: Block[] = [
  ...contentBlocks,
  ...sections,
  tabsBlock,
  oldPart('unconverted', [blocksField('children', 'Inside this part', 'inner', 1)]),
  oldPart('inner-unconverted', []),
];

export function blocksField(name: string, label: string, area: Area = 'page', level = 1): BlocksField {
  const slugs = [
    ...(level <= LEVELS ? [sectionSlug(area, level)] : []),
    ...contentBlocks.map(({ slug }) => slug),
    ...(area === 'page' ? ['tabs', 'unconverted'] : ['inner-unconverted']),
  ];
  return {
    name,
    label,
    type: 'blocks',
    blocks: [],
    blockReferences: slugs as BlockSlug[],
    labels: { singular: 'Part', plural: 'Parts' },
    admin: { initCollapsed: true },
  };
}
