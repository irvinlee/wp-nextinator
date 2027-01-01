import type { Address } from './address.ts';
import type { Look, Style } from './design.ts';

/** The content of one page, post, header, footer or other template. */
export type PageContent = {
  /** The item in the package, such as `wp:page/12`. */
  item: Address;
  /** The background and other styles of this page only. */
  style?: Style;
  /** One list for each numbered page. Most items have one. */
  pages: PageElement[][];
};

/**
 * The parts of each kind of element that can have a look of their own. `root`
 * is the outermost one.
 */
export const PARTS = {
  // Layout. `inner` limits the width of the content while the background fills `root`.
  container: ['root', 'inner', 'overlay', 'topShape', 'bottomShape'],
  spacer: ['root'],
  divider: ['root', 'line', 'content'],
  anchor: ['root'],

  // Text
  heading: ['root'],
  text: ['root'],
  list: ['root', 'item', 'marker', 'content'],
  quote: ['root', 'citation'],
  table: ['root', 'table', 'headerCell', 'cell', 'caption'],
  code: ['root'],
  button: ['root', 'button', 'icon'],
  alert: ['root', 'title', 'text', 'closeButton'],

  // Pictures, sound and files
  image: ['root', 'image', 'caption'],
  icon: ['root', 'icon'],
  gallery: ['root', 'item', 'image', 'caption'],
  carousel: ['root', 'slide', 'image', 'caption', 'arrow', 'dot'],
  video: ['root', 'video', 'playIcon', 'caption'],
  audio: ['root', 'caption'],
  file: ['root', 'link', 'button'],
  map: ['root'],

  // Combinations
  box: ['root', 'picture', 'icon', 'content', 'title', 'text'],
  'icon-list': ['root', 'item', 'icon', 'text'],
  'social-icons': ['root', 'item', 'icon'],
  testimonial: ['root', 'text', 'person', 'picture', 'name', 'role'],
  // `listEnd` is the space after the last tab, which can carry a border.
  tabs: ['root', 'list', 'tab', 'label', 'icon', 'listEnd', 'panel'],
  accordion: ['root', 'item', 'title', 'label', 'icon', 'panel'],
  counter: ['root', 'number', 'prefix', 'suffix', 'title'],
  progress: ['root', 'title', 'track', 'bar', 'label'],
  rating: ['root', 'title', 'icon', 'markedIcon'],
  menu: ['root', 'list', 'link', 'submenu', 'toggle'],

  // Kept as it was
  html: ['root'],
} as const satisfies Record<string, readonly string[]>;

export type ElementType = keyof typeof PARTS;

type Base<Type extends ElementType> = {
  /** Unique in the item, and the same in every run. Lowercase letters, digits and hyphens. */
  id: string;
  type: Type;
  /** The reader and its name for this, such as `elementor/nested-tabs`. Missing if the reader added the element itself. */
  source?: string;
  /** The name that the site owner gave it in the page builder. */
  name?: string;
  /** What `#links` lead to. */
  htmlId?: string;
  /** CSS classes that the site owner added by hand. */
  cssClasses?: string[];
  parts: Partial<Record<(typeof PARTS)[Type][number], Look>>;
  animations?: Animation[];
};

export type Animation = {
  starts: 'on-load' | 'when-visible' | 'on-hover';
  effect: 'fade' | 'slide' | 'zoom' | 'bounce' | 'rotate' | 'wobble' | 'pulse';
  from?: 'top' | 'right' | 'bottom' | 'left';
  /** In milliseconds. */
  duration: number;
  delay: number;
};

/** HTML for inside a line of text, such as links and bold words. */
export type InlineHtml = string;
/** HTML with paragraphs, lists and the like. */
export type Html = string;

export type Link = { href: Address; newTab?: boolean; nofollow?: boolean };

/**
 * `width` and `height` are the size that the page builder asked for, which is
 * often smaller than the file. If their ratio differs from the file's, the
 * picture is cropped around its center.
 */
export type Picture = { src: Address; width: number; height: number; alt: string };

/** A Font Awesome icon, or a drawing from the package. */
export type Icon = { set: 'solid' | 'regular' | 'brands'; name: string } | { src: Address };

/** A setting that isn't CSS and can differ for some screens. */
export type PerScreen<T> = { all: T; screens?: Record<string, T> };

export type ContainerTag = 'div' | 'section' | 'header' | 'footer' | 'main' | 'article' | 'aside' | 'nav' | 'figure';
export type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'div' | 'span' | 'p';

export type ContainerElement = Base<'container'> & {
  tag: ContainerTag;
  /** Makes the whole container a link. */
  link?: Link;
  /** What moves behind the content. Colors, gradients and pictures are CSS. */
  background?:
    | { kind: 'video'; video: VideoSource; poster?: Picture; plays: 'once' | 'forever' }
    | { kind: 'slideshow'; pictures: Picture[]; seconds: number; zooms: boolean };
  /** Drawn edges, such as waves. */
  shapes?: { edge: 'top' | 'bottom'; svg: Html }[];
  children: PageElement[];
};

export type SpacerElement = Base<'spacer'>;

export type DividerElement = Base<'divider'> & { content?: { html: InlineHtml } | { icon: Icon } };

export type AnchorElement = Base<'anchor'> & { htmlId: string };

export type HeadingElement = Base<'heading'> & { tag: HeadingTag; html: InlineHtml; link?: Link };

/** With the tag `p` or `span`, the HTML has to fit inside a line. */
export type TextElement = Base<'text'> & { tag: 'div' | 'p' | 'span'; html: Html; link?: Link };

/** A list whose items hold other elements. A list of plain text is a `text`. */
export type ListElement = Base<'list'> & {
  isNumbered: boolean;
  items: { marker?: Icon; children: PageElement[] }[];
};

export type QuoteElement = Base<'quote'> & { children: PageElement[]; citation?: InlineHtml };

export type TableElement = Base<'table'> & {
  rows: { section: 'head' | 'body' | 'foot'; cells: TableCell[] }[];
  caption?: InlineHtml;
};

export type TableCell = {
  html: InlineHtml;
  isHeader: boolean;
  align?: 'left' | 'center' | 'right';
  columnSpan?: number;
  rowSpan?: number;
};

/** Text that keeps its spaces and line breaks. */
export type CodeElement = Base<'code'> & { tag: 'code' | 'pre'; html: InlineHtml };

export type ButtonElement = Base<'button'> & {
  html: InlineHtml;
  link?: Link;
  icon?: { icon: Icon; side: 'start' | 'end' };
};

export type AlertElement = Base<'alert'> & { title: InlineHtml; html: InlineHtml; canClose: boolean };

/** `picture` is `null` if the file is gone. */
export type ImageElement = Base<'image'> & {
  picture: Picture | null;
  caption?: InlineHtml;
  link?: Link;
  opensViewer?: boolean;
};

export type IconElement = Base<'icon'> & { icon: Icon; link?: Link };

export type PictureItem = { picture: Picture; caption?: InlineHtml; link?: Link };

export type GalleryElement = Base<'gallery'> & { items: PictureItem[]; caption?: InlineHtml; opensViewer: boolean };

export type CarouselElement = Base<'carousel'> & {
  /** Describes the carousel to people who can't see it. */
  label?: string;
  items: PictureItem[];
  opensViewer: boolean;
  slidesShown: PerScreen<number>;
  slidesMoved: PerScreen<number>;
  effect: 'slide' | 'fade';
  hasArrows: boolean;
  hasDots: boolean;
  /** Missing if the slides only move when the visitor moves them. */
  autoplaySeconds?: number;
  pausesOnHover: boolean;
  startsOver: boolean;
};

export type VideoSource = { src: Address } | { provider: 'youtube' | 'vimeo' | 'dailymotion'; videoId: string };

export type VideoElement = Base<'video'> & {
  video: VideoSource;
  /** Shown until the video plays. */
  poster?: Picture;
  caption?: InlineHtml;
  autoplay: boolean;
  isMuted: boolean;
  startsOver: boolean;
  hasControls: boolean;
  /** In seconds. */
  start?: number;
  end?: number;
};

export type AudioElement = Base<'audio'> & {
  src: Address;
  caption?: InlineHtml;
  autoplay: boolean;
  startsOver: boolean;
};

export type FileElement = Base<'file'> & { link: Link; html: InlineHtml; buttonText?: InlineHtml };

export type MapElement = Base<'map'> & { place: string; zoom: number };

/** A picture or icon with a title and a text. */
export type BoxElement = Base<'box'> & {
  visual?: { picture: Picture } | { icon: Icon };
  titleTag: HeadingTag;
  title: InlineHtml;
  html: InlineHtml;
  link?: Link;
};

export type IconListElement = Base<'icon-list'> & { items: { icon?: Icon; html: InlineHtml; link?: Link }[] };

/** `label` says where the icon leads, for people who can't see it. */
export type SocialIconsElement = Base<'social-icons'> & { items: { icon: Icon; label: string; link?: Link }[] };

export type TestimonialElement = Base<'testimonial'> & {
  html: InlineHtml;
  picture?: Picture;
  name: InlineHtml;
  role: InlineHtml;
  link?: Link;
};

export type TabsElement = Base<'tabs'> & {
  items: { label: InlineHtml; icon?: Icon; selectedIcon?: Icon; children: PageElement[] }[];
  /** The position of the open tab, from 0. */
  openItem: number;
  isVertical: boolean;
  /** The screens on which the tabs become an accordion. */
  accordionOn?: string[];
};

export type AccordionElement = Base<'accordion'> & {
  titleTag: HeadingTag;
  items: { title: InlineHtml; children: PageElement[] }[];
  icon?: Icon;
  openIcon?: Icon;
  /** The positions of the items that are open at first, from 0. */
  openItems: number[];
  allowsSeveralOpen: boolean;
  /** Tells search engines that these are questions and answers. */
  isFaq: boolean;
};

export type CounterElement = Base<'counter'> & {
  from: number;
  to: number;
  /** In milliseconds. */
  duration: number;
  /** Between the thousands. Empty for none. */
  separator: string;
  prefix: string;
  suffix: string;
  titleTag: HeadingTag;
  title: InlineHtml;
};

export type ProgressElement = Base<'progress'> & {
  titleTag: HeadingTag;
  title: InlineHtml;
  percent: number;
  label: InlineHtml;
  showsPercent: boolean;
};

export type RatingElement = Base<'rating'> & { value: number; max: number; title?: InlineHtml; icon: Icon };

/** Shows a menu, which is stored apart from the pages. */
export type MenuElement = Base<'menu'> & {
  menu: Address;
  isVertical: boolean;
  /** The screens on which a button opens the menu. */
  collapsedOn: string[];
};

/** What no component can show, as WordPress showed it. */
export type HtmlElement = Base<'html'> & {
  html: Html;
  /** The `source` of everything inside that would have been an element of its own. */
  contains: string[];
};

export type PageElement =
  | ContainerElement
  | SpacerElement
  | DividerElement
  | AnchorElement
  | HeadingElement
  | TextElement
  | ListElement
  | QuoteElement
  | TableElement
  | CodeElement
  | ButtonElement
  | AlertElement
  | ImageElement
  | IconElement
  | GalleryElement
  | CarouselElement
  | VideoElement
  | AudioElement
  | FileElement
  | MapElement
  | BoxElement
  | IconListElement
  | SocialIconsElement
  | TestimonialElement
  | TabsElement
  | AccordionElement
  | CounterElement
  | ProgressElement
  | RatingElement
  | MenuElement
  | HtmlElement;

export function childrenOf(element: PageElement): PageElement[] {
  if ('children' in element) return element.children;
  if (element.type === 'list' || element.type === 'tabs' || element.type === 'accordion') {
    return element.items.flatMap((item) => item.children);
  }
  return [];
}

/** Every element, each one before the elements inside it. */
export function* allElements(elements: PageElement[]): Generator<PageElement> {
  for (const element of elements) {
    yield element;
    yield* allElements(childrenOf(element));
  }
}
