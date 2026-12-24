import { type Breakpoints, type Css, childrenOf, type PageNode, type Screen, type Style } from '@/page-format';

export function className(id: string, part = 'root'): string {
  return part === 'root' ? `n-${id}` : `n-${id}-${part}`;
}

function selector(id: string, part: string): string {
  if (part === 'activeTab') return `.${className(id, 'tab')}[aria-selected="true"]`;
  if (part === 'listEnd') return `.${className(id, 'list')}::after`;
  return `.${className(id, part)}`;
}

/** One style sheet for a page, with the desktop styles first and the smallest screen last. */
export function pageCss(nodes: PageNode[], { tabletMax, mobileMax }: Breakpoints): string {
  const styles = nodes.flatMap(collectStyles);
  const rules = (key: keyof Style, suffix = '') =>
    styles
      .map(({ selector, style }) => (style[key] ? `${selector}${suffix}{${declarations(style[key])}}` : ''))
      .join('');

  const screens: Record<Screen, string> = {
    desktop: `(min-width:${tabletMax + 1}px)`,
    tablet: `(min-width:${mobileMax + 1}px) and (max-width:${tabletMax}px)`,
    mobile: `(max-width:${mobileMax}px)`,
  };
  const hide = (Object.keys(screens) as Screen[]).map((screen) => {
    const selectors = nodes.flatMap((node) => hiddenSelectors(node, screen));
    return selectors.length > 0 ? `@media ${screens[screen]}{${selectors.join(',')}{display:none!important}}` : '';
  });

  return [
    rules('base'),
    rules('hover', ':hover'),
    `@media (max-width:${tabletMax}px){${rules('tablet')}}`,
    `@media ${screens.mobile}{${rules('mobile')}}`,
    ...hide,
  ].join('\n');
}

function collectStyles(node: PageNode): { selector: string; style: Style }[] {
  const own = Object.entries(node.styles as Record<string, Style | undefined>).flatMap(([part, style]) =>
    style ? [{ selector: selector(node.id, part), style }] : [],
  );
  return [...own, ...childrenOf(node).flatMap(collectStyles)];
}

function hiddenSelectors(node: PageNode, screen: Screen): string[] {
  const own = node.hiddenOn?.includes(screen) ? [`.${className(node.id)}`] : [];
  return [...own, ...childrenOf(node).flatMap((child) => hiddenSelectors(child, screen))];
}

function declarations(css: Css): string {
  return Object.entries(css)
    .map(([property, value]) => {
      if (!/^-{0,2}[a-z][a-z-]*$/.test(property) || /[<>{};\\]/.test(value)) {
        throw new Error(`The style ${JSON.stringify({ [property]: value })} is not safe.`);
      }
      return `${property}:${value}`;
    })
    .join(';');
}
