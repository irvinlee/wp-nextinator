import type { Breakpoints, ImageFile, LinkTarget, Style } from '../page-format.ts';
import { cleanHtml, type HtmlOptions } from './html.ts';
import { code, type ReportKind } from './report.ts';
import type { Settings } from './settings.ts';
import { readTheme, type Theme } from './theme.ts';
import { isJson, type Json, text } from './values.ts';

export type SavedPage = {
  id: number;
  slug: string;
  title: string;
  status: string;
  is_front_page: boolean;
  elements: unknown;
};

export type SavedSite = { kit_settings: unknown; global_variables: unknown; images: unknown };

export type Note = (kind: ReportKind, detail: string) => void;

export type LinkOptions = { newTab?: boolean | undefined; nofollow?: boolean | undefined };

type SavedImage = ImageFile & { id: number; alt: string; sizes: Record<string, ImageFile> };

/** Everything pages share: colors, fonts, images and page addresses. */
export class Site {
  readonly name: string;
  readonly theme: Theme;
  /** Path in `public/` to the address on the WordPress site. */
  readonly usedImages = new Map<string, string>();
  readonly #images: SavedImage[];
  readonly #origin: string | undefined;
  readonly #pages: SavedPage[];

  constructor(name: string, saved: SavedSite, pages: SavedPage[], note: Note) {
    this.name = name;
    this.theme = readTheme(saved.kit_settings, saved.global_variables, note);
    this.#images = Array.isArray(saved.images) ? saved.images.flatMap(readImage) : [];
    this.#origin = this.#images[0] && new URL(this.#images[0].src).origin;
    this.#pages = pages.filter(isPublished);
  }

  get breakpoints(): Breakpoints {
    return this.theme.breakpoints;
  }

  pathOf(page: SavedPage): string {
    return page.is_front_page ? `/${this.name}/` : `/${this.name}/${page.slug}/`;
  }

  colorVariable = (value: unknown): string | undefined => {
    const id = /^globals\/colors\?id=([\w-]+)$/.exec(String(value))?.[1];
    return id && this.theme.colors.has(id) ? `var(--color-${id})` : undefined;
  };

  typography(id: string): Style | undefined {
    return this.theme.typography.get(id);
  }

  link(url: string, { newTab = false, nofollow = false }: LinkOptions, note: Note): LinkTarget | undefined {
    const target = { newTab, nofollow };
    if (/^(#|mailto:|tel:)/i.test(url)) return { href: url, isGeneratedPage: false, ...target };

    const base = this.#origin ?? 'http://wordpress.invalid';
    const parsed = URL.canParse(url, base) ? new URL(url, base) : undefined;
    if (!parsed || !['http:', 'https:'].includes(parsed.protocol)) {
      note('link', `${code(url)} was removed`);
      return undefined;
    }
    if (parsed.origin !== base) return { href: parsed.href, isGeneratedPage: false, ...target };

    const page = this.#pages.find((candidate) => {
      const paths = candidate.is_front_page ? ['/', `/${candidate.slug}/`] : [`/${candidate.slug}/`];
      return paths.includes(parsed.pathname.replace(/\/?$/, '/'));
    });
    if (!page) note('link', `${code(url)} points to a page that was not generated`);
    const path = page ? this.pathOf(page) : `/${this.name}${parsed.pathname}`;
    return { href: `${path}${parsed.search}${parsed.hash}`, isGeneratedPage: page !== undefined, ...target };
  }

  linkToPage(id: unknown, options: LinkOptions, note: Note): LinkTarget | undefined {
    const page = this.#pages.find((candidate) => candidate.id === id);
    if (page) return { href: this.pathOf(page), isGeneratedPage: true, newTab: false, nofollow: false, ...options };
    note('link', `The link to page ${code(id)} was removed`);
    return undefined;
  }

  image(
    reference: { id?: unknown; url?: unknown },
    sizeName: string,
    note: Note,
  ): (ImageFile & { alt: string }) | null {
    const image = this.#images.find(({ id, src, sizes }) =>
      reference.id !== undefined
        ? id === reference.id
        : [src, ...Object.values(sizes).map((file) => file.src)].includes(String(reference.url)),
    );
    const file = image && (image.sizes[sizeName] ?? image);
    if (image && !image.sizes[sizeName] && !WORDPRESS_SIZES.includes(sizeName)) {
      note('image', `The size ${code(sizeName)} is not in the data, so the full image is shown`);
    }
    const fileName = file && /\/([\w.-]+\.(png|jpe?g|gif|webp|avif))$/i.exec(new URL(file.src).pathname)?.[1];
    if (!image || !file || !fileName) {
      note('image', code(reference));
      return null;
    }
    const path = `/images/${this.name}/${fileName}`;
    this.usedImages.set(path, file.src);
    return { src: path, width: file.width, height: file.height, alt: image.alt };
  }

  html(html: string, note: Note, options: Pick<HtmlOptions, 'inline' | 'insideLink' | 'curlQuotes'> = {}): string {
    noteShortcodes(html, note);
    return cleanHtml(html, {
      ...options,
      resolveLink: (url) => this.link(url, {}, note),
      resolveImage: (url) => this.image({ url }, 'full', note) ?? undefined,
      onRemoved: (what) => note('html', code(what)),
    });
  }
}

/** WordPress replaces shortcodes such as `[gallery]` anywhere on a page. */
export function noteShortcodes(content: string, note: Note): void {
  for (const [shortcode] of content.matchAll(/(?<!\[)\[[a-z][\w-]*(\s[^\]]*)?\/?\](?!\])/gi)) {
    note('shortcode', code(shortcode));
  }
}

/** WordPress skips these sizes when the original is smaller, and shows the full image. */
const WORDPRESS_SIZES = ['full', 'large', 'medium_large', 'medium', 'thumbnail', '1536x1536', '2048x2048'];

export function isPublished(page: SavedPage): boolean {
  return page.status === 'publish';
}

function readImage(saved: unknown): SavedImage[] {
  if (!isJson(saved)) return [];
  const file = readImageFile(saved);
  if (!file || typeof saved.id !== 'number') return [];
  const sizes = Object.entries(isJson(saved.sizes) ? saved.sizes : {}).flatMap(([name, size]) => {
    const sizeFile = isJson(size) ? readImageFile(size) : undefined;
    return sizeFile ? [[name, sizeFile] as const] : [];
  });
  return [{ ...file, id: saved.id, alt: text(saved.alt) ?? '', sizes: Object.fromEntries(sizes) }];
}

function readImageFile({ url, width, height }: Json): ImageFile | undefined {
  if (typeof url !== 'string' || !/^https?:/.test(url) || !URL.canParse(url)) return undefined;
  return typeof width === 'number' && typeof height === 'number' ? { src: url, width, height } : undefined;
}

export const PLACEHOLDER_IMAGE = 'No image was chosen. Elementor shows its own placeholder, which is not copied';

/** Text that Elementor fills in itself when it is not saved. */
export function textOrDefault(
  settings: Settings,
  key: string,
  parse: (value: unknown) => string | undefined,
  defaultText: string,
  note: Note,
): string {
  if (settings.has(key)) return settings.take(key, parse) ?? '';
  note('default', `${code(key)} is ${code(defaultText)}`);
  return defaultText;
}

/** Shared by both readers: whatever a reader did not take is reported. */
export function reportRemaining(settings: Settings, note: Note): void {
  for (const [key, value] of settings.remaining()) note('setting', `${code(key)} = ${code(value)}`);
}
