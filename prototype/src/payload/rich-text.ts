import {
  AlignFeature,
  BlockquoteFeature,
  BoldFeature,
  editorConfigFactory,
  FixedToolbarFeature,
  HeadingFeature,
  InlineCodeFeature,
  ItalicFeature,
  LinkFeature,
  type LinkFeatureServerProps,
  lexicalEditor,
  OrderedListFeature,
  ParagraphFeature,
  StrikethroughFeature,
  SubscriptFeature,
  SuperscriptFeature,
  UnderlineFeature,
  UnorderedListFeature,
} from '@payloadcms/richtext-lexical';
import type { SanitizedConfig } from 'payload';
import { checkAddress } from './address.ts';

/** Payload's own address field encodes addresses that it doesn't recognize, again on every save. */
const linkFields: LinkFeatureServerProps['fields'] = ({ defaultFields }) =>
  defaultFields.map((field) =>
    'name' in field && field.name === 'url'
      ? {
          name: 'url',
          type: 'text',
          label: field.label,
          required: true,
          validate: (value: unknown) => (value ? checkAddress(value) : 'Enter an address.'),
        }
      : field,
  );

/** The editor in the browser drops formatting without a feature here, even when the server accepts it. */
const features = [
  FixedToolbarFeature(),
  ParagraphFeature(),
  HeadingFeature(),
  BoldFeature(),
  ItalicFeature(),
  UnderlineFeature(),
  StrikethroughFeature(),
  SuperscriptFeature(),
  SubscriptFeature(),
  InlineCodeFeature(),
  LinkFeature({ enabledCollections: [], disableAutoLinks: true, fields: linkFields }),
  UnorderedListFeature(),
  OrderedListFeature(),
  BlockquoteFeature(),
  AlignFeature(),
];

export const editor = lexicalEditor({ features });

export function editorConfig(config: SanitizedConfig) {
  return editorConfigFactory.fromFeatures({ config, features });
}
