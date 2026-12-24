import { isJson, type Json } from '../src/convert/values.ts';

/** What a saved page has to show, worked out from the saved data without the readers. */
export type Expected = { links: string[]; images: string[]; icons: number; tags: string[]; css: string[] };

type SavedSiteFile = {
  global_variables: Record<string, { label: string }>;
  images: { id: number; url: string; alt: string; sizes: Record<string, { url: string }> }[];
};

const COLUMN_WIDTHS: Record<number, string> = { 33: '33.3333%', 50: '50%', 100: '100%' };

/** Shown as text, checked in its own test, or never visible. */
const NOT_STYLES = [
  ...['title', 'editor', 'text', 'caption', 'caption_source', 'tabs', 'paragraph', 'classes'],
  ...['_title', 'structure', '_inline_size', 'background_background', 'image_size'],
];

export function expectedOn(elements: Json[], site: string, saved: SavedSiteFile): Expected {
  const expected: Expected = { links: [], images: [], icons: 0, tags: [], css: [] };

  const addLink = (url: string, target = '') =>
    expected.links.push(linkEntry(url.startsWith('/') ? `/${site}${url}` : url, target));
  const addImage = (id: unknown, size: string) => {
    const image = saved.images.find((candidate) => candidate.id === id);
    if (!image) throw new Error(`Image ${id} is not in site.json.`);
    expected.images.push(`${(image.sizes[size] ?? image).url.split('/').pop()} "${image.alt}"`);
  };

  const visit = (element: Json) => {
    const id = String(element.id);
    const addCss = (declaration: string) => expected.css.push(`${id} ${declaration}`);
    const settings = isJson(element.settings) ? element.settings : {};

    for (const [key, value] of Object.entries(settings)) {
      if (NOT_STYLES.includes(key)) continue;
      switch (key) {
        case '__globals__':
          for (const [name, reference] of Object.entries(value as Record<string, string>)) {
            const global = reference.split('id=')[1];
            if (name === 'background_color') addCss(`background-color:var(--color-${global})`);
            else if (name === 'title_color') addCss(`color:var(--color-${global})`);
            else if (name === 'typography_typography') {
              addCss(`font-family:var(--font-${global}-family)`);
              addCss(`font-weight:var(--font-${global}-weight)`);
            } else throw new Error(`Add what to expect for the global ${name}.`);
          }
          break;
        case 'align':
          addCss(`text-align:${value}`);
          break;
        case 'flex_direction':
          addCss(`flex-direction:${value}`);
          break;
        case 'content_width':
          if (value !== 'full') throw new Error('Add what to expect for a boxed container.');
          addCss('not max-width:var(--container-width)');
          break;
        case 'padding':
          for (const side of ['top', 'right', 'bottom', 'left']) {
            addCss(`padding-${side}:${(value as Json)[side]}${(value as Json).unit}`);
          }
          break;
        case '_column_size':
          addCss(`width:${COLUMN_WIDTHS[Number(value)]}`);
          break;
        case 'header_size':
          expected.tags.push(`${id} ${value}`);
          break;
        case 'tag':
          expected.tags.push(`${id} ${(value as Json).value}`);
          break;
        case 'link': {
          const typed = (value as { value?: { destination: { value: string } } }).value;
          const { url, is_external: external } = value as { url: string; is_external: string };
          if (typed) addLink(typed.destination.value);
          else addLink(url, external ? '_blank' : '');
          break;
        }
        case 'image': {
          const typed = (value as { value?: { src: { value: { id: Json } }; size: { value: string } } }).value;
          if (typed) addImage(typed.src.value.id.value, typed.size.value);
          else addImage((value as Json).id, String(settings.image_size));
          break;
        }
        case 'icon_list':
          for (const item of value as { selected_icon: Json; link?: { url: string } }[]) {
            if (item.selected_icon.value) expected.icons += 1;
            if (item.link) addLink(item.link.url);
          }
          break;
        default:
          throw new Error(`Add what to expect for the setting ${key}.`);
      }
    }

    for (const { variants } of Object.values((element.styles ?? {}) as Record<string, { variants: Json[] }>)) {
      for (const { meta, props } of variants) {
        if ((meta as Json).breakpoint !== 'desktop' || (meta as Json).state) throw new Error('Add this kind of style.');
        for (const [property, value] of Object.entries(props as Record<string, Json>)) {
          const isBackground = value.$$type === 'background';
          const shown = isBackground ? (value.value as { color: Json }).color : value;
          addCss(`${isBackground ? 'background-color' : property}:${newerValue(shown, saved)}`);
        }
      }
    }
    for (const child of element.elements as Json[]) visit(child);
  };

  elements.forEach(visit);
  return expected;
}

/** Next.js adds the last slash of its own addresses in the build, not in tests. */
function linkEntry(url: string, target: string): string {
  return `${url.replace(/\/$/, '')} ${target}`.trim();
}

function newerValue({ $$type: type, value }: Json, saved: SavedSiteFile): string {
  if (typeof type === 'string' && type.startsWith('global-')) {
    return `var(--variable-${saved.global_variables[String(value)]?.label})`;
  }
  if (type === 'size') {
    const { size, unit } = value as { size: number; unit: string };
    return size === 0 ? '0' : `${size}${unit}`;
  }
  if (type === 'flex') {
    const { flexGrow, flexShrink, flexBasis } = value as Record<string, Json>;
    return [flexGrow, flexShrink, flexBasis].map((part) => newerValue(part as Json, saved)).join(' ');
  }
  if (type === 'string' || type === 'color' || type === 'number') return String(value);
  throw new Error(`Add what to expect for the type ${type}.`);
}

/** The same facts, read back from a page's HTML. */
export function shownIn(html: string, expected: Expected): Expected {
  const attribute = (tag: string, name: string) =>
    (new RegExp(` ${name}="([^"]*)"`).exec(tag)?.[1] ?? '').replaceAll('&amp;', '&');
  const tags = (name: string) => html.match(new RegExp(`<${name} [^>]*>`, 'g')) ?? [];

  const desktopCss = html.match(/<style>(.*?)@media/s)?.[1] ?? '';
  const rules = [...desktopCss.matchAll(/\.n-(\w+)[^{},]*\{([^}]*)\}/g)].filter(([rule]) => !rule.includes(':hover'));
  const declared = new Set(rules.flatMap(([, id, body]) => (body ?? '').split(';').map((entry) => `${id} ${entry}`)));

  return {
    links: tags('a').map((tag) => linkEntry(attribute(tag, 'href'), attribute(tag, 'target'))),
    images: tags('img').map((tag) => {
      const file = new URL(attribute(tag, 'src'), 'http://app.example').searchParams.get('url') ?? '';
      return `${file.split('/').pop()} "${attribute(tag, 'alt')}"`;
    }),
    icons: tags('svg').length,
    tags: expected.tags.filter((entry) => {
      const [id, tag] = entry.split(' ');
      return new RegExp(`<${tag} [^>]*class="[^"]*\\bn-${id}["\\s]`).test(html);
    }),
    css: expected.css.filter((entry) => {
      const absent = entry.replace(' not ', ' ');
      return absent === entry ? declared.has(entry) : !declared.has(absent);
    }),
  };
}
