export type Css = Record<string, string>;

export type Style = {
  base?: Css;
  hover?: Css;
  tablet?: Css;
  mobile?: Css;
};

export type Screen = 'desktop' | 'tablet' | 'mobile';

export type Breakpoints = { tabletMax: number; mobileMax: number };

export type LinkTarget = {
  href: string;
  isGeneratedPage: boolean;
  newTab: boolean;
  nofollow: boolean;
};

export type ImageFile = { src: string; width: number; height: number };

export type ContainerTag = 'div' | 'section' | 'header' | 'footer' | 'main' | 'article' | 'aside' | 'nav';
export type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'div' | 'span' | 'p';

type Base<Type extends string, Part extends string> = {
  id: string;
  type: Type;
  styles: Partial<Record<Part, Style>>;
  hiddenOn?: Screen[];
};

/** `inner` limits the width of the content while the background fills `root`. */
export type ContainerNode = Base<'container', 'root' | 'inner'> & { tag: ContainerTag; children: PageNode[] };

export type HeadingNode = Base<'heading', 'root'> & { tag: HeadingTag; html: string; link?: LinkTarget };

export type TextNode = Base<'text', 'root'> & { tag: 'div' | 'p'; html: string; link?: LinkTarget };

/** Images, buttons and dividers get a wrapper only when `root` is set. */
export type ImageNode = Base<'image', 'root' | 'image' | 'caption'> & {
  image: ImageFile | null;
  alt: string;
  caption?: string;
  link?: LinkTarget;
};

export type ButtonNode = Base<'button', 'root' | 'button'> & { html: string; link?: LinkTarget };

export type DividerNode = Base<'divider', 'root' | 'line'>;

export type IconListNode = Base<'icon-list', 'root' | 'item' | 'icon' | 'label'> & {
  items: { icon: string | null; html: string; link?: LinkTarget }[];
};

/** `listEnd` is the space after the last tab, which can carry a border. */
export type TabsNode = Base<'tabs', 'root' | 'list' | 'tab' | 'activeTab' | 'listEnd' | 'panel'> & {
  items: { label: string; children: PageNode[] }[];
};

export type UnconvertedNode = Base<'unconverted', 'root'> & {
  source: string;
  html: string;
  children: PageNode[];
};

export type PageNode =
  | ContainerNode
  | HeadingNode
  | TextNode
  | ImageNode
  | ButtonNode
  | DividerNode
  | IconListNode
  | TabsNode
  | UnconvertedNode;

export type Page = {
  site: string;
  slug: string;
  path: string;
  title: string;
  breakpoints: Breakpoints;
  nodes: PageNode[];
};

export function childrenOf(node: PageNode): PageNode[] {
  switch (node.type) {
    case 'container':
    case 'unconverted':
      return node.children;
    case 'tabs':
      return node.items.flatMap((item) => item.children);
    default:
      return [];
  }
}
