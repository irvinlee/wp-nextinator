import type { Css, HeadingTag, LinkTarget, Style } from '../page-format.ts';
import type { ElementReader, Reading } from './element.ts';
import { code } from './report.ts';
import { type Note, PLACEHOLDER_IMAGE, type Site, textOrDefault } from './site.ts';
import { fontFamily } from './theme.ts';
import { color, isEmpty, isJson, isSafeCss, type Json, length, mergeStyles, oneOf, text } from './values.ts';

const BODY_LINE_HEIGHT = '1.5';

export function isTyped(value: unknown): value is { $$type: string; value: unknown } {
  return isJson(value) && typeof value.$$type === 'string' && 'value' in value;
}

const typed =
  <T>(types: string[], parse: (value: unknown) => T | undefined) =>
  (value: unknown): T | undefined =>
    isTyped(value) && types.includes(value.$$type) ? parse(value.value) : undefined;

const TEXT_TYPES = ['string', 'escaped-html', 'html', 'html-v2', 'html-v3'];

/** Newer text types wrap the text once more, in `content`. */
function typedText(value: unknown): string | undefined {
  if (!isTyped(value) || !TEXT_TYPES.includes(value.$$type)) return undefined;
  return isJson(value.value) ? typedText(value.value.content) : text(value.value);
}

const layoutTag = typed(['string'], oneOf('div', 'section', 'header', 'footer', 'main', 'article', 'aside', 'nav'));

const readLayout =
  (defaults: Css): ElementReader =>
  (reading) => ({
    id: reading.element.id,
    type: 'container',
    tag: reading.settings.take('tag', layoutTag) ?? 'div',
    styles: {
      root: mergeStyles({ base: { ...reading.placement, padding: '10px', ...defaults } }, localStyles(reading)),
    },
    children: reading.readChildren(),
  });

const readHeading: ElementReader = (reading) => {
  const { element, settings, site, note, placement } = reading;
  const link = readLink(reading);
  const headingTag = oneOf<HeadingTag>('h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div', 'span', 'p');
  return {
    id: element.id,
    type: 'heading',
    tag: settings.take('tag', typed(['string'], headingTag)) ?? 'h2',
    html: site.html(textOrDefault(settings, 'title', typedText, 'This is a title', note), note, {
      inline: true,
      insideLink: link !== undefined,
    }),
    ...(link && { link }),
    styles: { root: mergeStyles({ base: { ...placement, margin: '0' } }, localStyles(reading)) },
  };
};

const readParagraph: ElementReader = (reading) => {
  const { element, settings, site, note, placement } = reading;
  const link = readLink(reading);
  return {
    id: element.id,
    type: 'text',
    tag: 'p',
    html: site.html(textOrDefault(settings, 'paragraph', typedText, 'Type your paragraph here', note), note, {
      inline: true,
      insideLink: link !== undefined,
    }),
    ...(link && { link }),
    styles: { root: mergeStyles({ base: { ...placement, margin: '0' } }, localStyles(reading)) },
  };
};

const readButton: ElementReader = (reading) => {
  const { element, settings, site, note, placement } = reading;
  const link = readLink(reading);
  return {
    id: element.id,
    type: 'button',
    html: site.html(textOrDefault(settings, 'text', typedText, 'Click here', note), note, {
      inline: true,
      insideLink: true,
    }),
    ...(link && { link }),
    styles: {
      button: mergeStyles(
        {
          base: {
            ...placement,
            padding: '12px 24px',
            'border-radius': '2px',
            'background-color': '#375efb',
            'line-height': BODY_LINE_HEIGHT,
          },
        },
        localStyles(reading),
      ),
    },
  };
};

const readImage: ElementReader = (reading) => {
  const { element, settings, site, note, placement } = reading;
  const link = readLink(reading);
  const saved =
    settings.take(
      'image',
      typed(['image'], (value) => (isJson(value) ? value : undefined)),
    ) ?? {};
  const source = typed(['image-src'], (value) => (isJson(value) ? value : undefined))(saved.src) ?? {};
  const id = typed(['image-attachment-id'], (value) => value)(source.id);
  const url = typed(['url'], (value) => value)(source.url);
  const reference = id === undefined ? { url } : { id };
  const size = isEmpty(saved.size) ? 'full' : (typedText(saved.size) ?? JSON.stringify(saved.size));
  const image = settings.has('image') ? site.image(reference, size, note) : null;
  if (!settings.has('image')) note('image', PLACEHOLDER_IMAGE);
  return {
    id: element.id,
    type: 'image',
    image: image && { src: image.src, width: image.width, height: image.height },
    alt: typedText(source.alt) ?? image?.alt ?? '',
    ...(link && { link }),
    styles: { image: mergeStyles({ base: { ...placement, display: 'block' } }, localStyles(reading)) },
  };
};

const readDivider: ElementReader = (reading) => ({
  id: reading.element.id,
  type: 'divider',
  styles: {
    line: mergeStyles(
      { base: { ...reading.placement, height: '1px', 'background-color': '#000' } },
      localStyles(reading),
    ),
  },
});

export const newerFormatReaders: Record<string, ElementReader> = {
  'e-flexbox': readLayout({ display: 'flex', 'flex-direction': 'row' }),
  'e-div-block': readLayout({ display: 'block', 'min-width': '30px' }),
  'e-heading': readHeading,
  'e-paragraph': readParagraph,
  'e-button': readButton,
  'e-image': readImage,
  'e-divider': readDivider,
};

function readLink({ settings, site, note }: Reading): LinkTarget | undefined {
  const link = settings.take(
    'link',
    typed(['link'], (value) => (isJson(value) ? value : undefined)),
  );
  if (!link || isEmpty(link.destination)) return undefined;
  const options = { newTab: isTyped(link.isTargetBlank) && link.isTargetBlank.value === true };
  if (isTyped(link.destination) && link.destination.$$type === 'query' && isJson(link.destination.value)) {
    return site.linkToPage(typed(['number'], (value) => value)(link.destination.value.id), options, note);
  }
  const url = typed(['url'], text)(link.destination);
  if (url) return site.link(url, options, note);
  note('setting', `Link ${code(link)}`);
  return undefined;
}

/** The styles saved with an element, for the classes the element uses. */
function localStyles({ element, settings, site, note }: Reading): Style {
  const isList = (value: unknown) => (Array.isArray(value) ? value : undefined);
  const classes = settings.take('classes', typed(['classes'], isList)) ?? [];
  for (const name of classes) {
    if (typeof name !== 'string' || !Object.hasOwn(element.styles, name)) note('setting', `Shared class ${code(name)}`);
  }
  const styles: Style[] = [];
  for (const [name, definition] of Object.entries(element.styles)) {
    if (!classes.includes(name) || !isJson(definition) || !Array.isArray(definition.variants)) {
      note('setting', `Style ${code(name)} = ${code(definition)}`);
      continue;
    }
    for (const variant of definition.variants) styles.push(readVariant(variant, site, note));
  }
  return mergeStyles(...styles);
}

function readVariant(variant: unknown, site: Site, note: Note): Style {
  const { meta, props, custom_css: customCss } = isJson(variant) ? variant : ({} as Json);
  const { breakpoint, state } = isJson(meta) ? meta : ({} as Json);
  if (!isEmpty(customCss)) note('setting', `Custom CSS ${code(customCss)}`);
  if (isEmpty(props) || !isJson(props)) return {};

  const target = variantTarget(breakpoint, state);
  if (!target) {
    note('setting', `Style for ${code({ breakpoint, state })} = ${code(props)}`);
    return {};
  }
  const css: Css = {};
  for (const [property, value] of Object.entries(props)) {
    const { converted, rest } = readProperty(property, value, site, note);
    Object.assign(css, converted);
    if (rest !== undefined) note('setting', `Style ${code(property)} = ${code(rest)}`);
  }
  return { [target]: css };
}

function variantTarget(breakpoint: unknown, state: unknown): keyof Style | undefined {
  const isBase = breakpoint === 'desktop' || breakpoint === null || breakpoint === undefined;
  if (state === 'hover') return isBase ? 'hover' : undefined;
  if (state !== null && state !== undefined) return undefined;
  if (isBase) return 'base';
  return oneOf('tablet', 'mobile')(breakpoint);
}

type ReadProperty = { converted: Css; rest?: unknown };

function readProperty(property: string, value: unknown, site: Site, note: Note): ReadProperty {
  if (!isTyped(value) || !/^[a-z-]+$/.test(property)) return { converted: {}, rest: value };

  if (value.$$type === 'background' && isJson(value.value)) {
    const { color: backgroundColor, ...others } = value.value;
    const parsed = scalar(backgroundColor, site);
    const rest = parsed === undefined ? value.value : others;
    return { converted: parsed === undefined ? {} : { 'background-color': parsed }, ...(!isEmpty(rest) && { rest }) };
  }
  if (value.$$type === 'flex' && isJson(value.value)) {
    const { flexGrow, flexShrink, flexBasis } = value.value;
    const parts = [
      isEmpty(flexGrow) ? '0' : scalar(flexGrow, site),
      isEmpty(flexShrink) ? '1' : scalar(flexShrink, site),
      isEmpty(flexBasis) ? 'auto' : scalar(flexBasis, site),
    ];
    return parts.includes(undefined) ? { converted: {}, rest: value } : { converted: { flex: parts.join(' ') } };
  }
  const naming = GROUPED[value.$$type]?.(property);
  if (naming && isJson(value.value)) {
    const converted: Css = {};
    for (const [side, sideValue] of Object.entries(value.value)) {
      if (isEmpty(sideValue)) continue;
      const parsed = scalar(sideValue, site);
      if (parsed === undefined || !/^[a-z-]+$/.test(side)) return { converted: {}, rest: value };
      converted[naming(side)] = parsed;
    }
    return { converted };
  }
  const parsed =
    property === 'font-family' && value.$$type === 'string'
      ? fontFamily(value.value, site.theme.fonts, note)
      : scalar(value, site);
  return parsed === undefined ? { converted: {}, rest: value } : { converted: { [property]: parsed } };
}

/** Values with one entry per side, corner or direction. */
const GROUPED: Record<string, (property: string) => (side: string) => string> = {
  dimensions: (property) => (side) => `${property}-${side}`,
  'border-width': () => (side) => `border-${side}-width`,
  'border-radius': () => (corner) => `border-${corner}-radius`,
  'layout-direction': (property) => (direction) => `${direction}-${property}`,
};

function scalar(value: unknown, site: Site): string | undefined {
  if (!isTyped(value)) return undefined;
  switch (value.$$type) {
    case 'size':
      return isJson(value.value) ? length(value.value.size, value.value.unit ?? 'px') : undefined;
    case 'number':
      return typeof value.value === 'number' ? String(value.value) : undefined;
    case 'color':
      return color(value.value);
    case 'string': {
      const raw = text(value.value);
      return raw && isSafeCss(raw) && !raw.includes('(') ? raw : undefined;
    }
    case 'global-color-variable':
    case 'global-font-variable':
    case 'global-size-variable':
      return site.theme.globalVariables.get(String(value.value));
    default:
      return undefined;
  }
}
