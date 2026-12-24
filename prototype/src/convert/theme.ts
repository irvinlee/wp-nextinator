import type { Breakpoints, Css, Style } from '../page-format.ts';
import { fontPackage } from './fonts.ts';
import { code } from './report.ts';
import { Settings } from './settings.ts';
import type { Note } from './site.ts';
import { color, isJson, length, mergeStyles, oneOf, size, sizeAs, text } from './values.ts';

export type Theme = {
  /** Variable names, without the leading dashes, and their values. */
  variables: Map<string, string>;
  colors: Set<string>;
  /** Global fonts by ID, as styles that point to variables. */
  typography: Map<string, Style>;
  /** Elementor 4 variables by ID. */
  globalVariables: Map<string, string>;
  fonts: Set<string>;
  breakpoints: Breakpoints;
};

const ID = (value: unknown) => (typeof value === 'string' && /^[\w-]+$/.test(value) ? value : undefined);

export function readTheme(kitSettings: unknown, globalVariables: unknown, note: Note): Theme {
  const kit = new Settings(kitSettings);
  const variables = new Map<string, string>();
  const define = (name: string, value: string) => {
    if (variables.has(name)) throw new Error(`The CSS variable --${name} is defined twice.`);
    variables.set(name, value);
  };

  const theme: Theme = {
    variables,
    colors: new Set(),
    typography: new Map(),
    globalVariables: new Map(),
    fonts: new Set(),
    breakpoints: {
      mobileMax: (kit.take('viewport_md', wholeNumber) ?? 768) - 1,
      tabletMax: (kit.take('viewport_lg', wholeNumber) ?? 1025) - 1,
    },
  };

  define('container-width', kit.take('container_width', size) ?? '1140px');
  define('widget-gap', kit.take('space_between_widgets', gap) ?? '20px');

  for (const item of [...kit.items('system_colors', []), ...kit.items('custom_colors', [])]) {
    const id = item.take('_id', ID);
    const value = item.take('color', color);
    item.ignore('title');
    if (!id || !value) continue;
    theme.colors.add(id);
    define(`color-${id}`, value);
  }

  for (const item of [...kit.items('system_typography', []), ...kit.items('custom_typography', [])]) {
    const id = item.take('_id', ID);
    item.ignore('title');
    if (!id) continue;
    item.take('typography_typography', oneOf('custom'));
    const style = readTypography(item, 'typography', theme.fonts, note);
    theme.typography.set(id, moveToVariables(style, `font-${id}`, define));
  }

  for (const [id, variable] of Object.entries(isJson(globalVariables) ? globalVariables : {})) {
    const value = readGlobalVariable(variable, theme.fonts, note);
    const label = isJson(variable) ? ID(variable.label) : undefined;
    if (!value || !label) {
      note('setting', `Global variable ${code(id)} = ${code(variable)}`);
      continue;
    }
    const name = `variable-${label}`;
    define(name, value);
    theme.globalVariables.set(id, `var(--${name})`);
  }

  for (const [key, value] of kit.remaining()) note('setting', `Site setting ${code(key)} = ${code(value)}`);
  return theme;
}

export function themeToCss(siteName: string, theme: Theme): string {
  const lines = [...theme.variables].map(([name, value]) => `  --${name}: ${value};`);
  return `[data-site="${siteName}"] {\n${lines.join('\n')}\n}\n`;
}

/** Reads a group of font settings that share a prefix. */
export function readTypography(settings: Settings, prefix: string, fonts: Set<string>, note: Note): Style {
  const keyword =
    (property: string) =>
    (value: unknown): Css | undefined =>
      typeof value === 'string' && /^[a-z0-9 -]+$/.test(value) ? { [property]: value } : undefined;

  return mergeStyles(
    settings.style(`${prefix}_font_family`, (value) => {
      const family = fontFamily(value, fonts, note);
      return family === undefined ? undefined : { 'font-family': family };
    }),
    settings.style(`${prefix}_font_size`, sizeAs('font-size')),
    settings.style(`${prefix}_font_weight`, keyword('font-weight')),
    settings.style(`${prefix}_text_transform`, keyword('text-transform')),
    settings.style(`${prefix}_font_style`, keyword('font-style')),
    settings.style(`${prefix}_text_decoration`, keyword('text-decoration')),
    settings.style(`${prefix}_line_height`, sizeAs('line-height')),
    settings.style(`${prefix}_letter_spacing`, sizeAs('letter-spacing')),
    settings.style(`${prefix}_word_spacing`, sizeAs('word-spacing')),
  );
}

export function fontFamily(value: unknown, fonts: Set<string>, note: Note): string | undefined {
  if (typeof value !== 'string' || !/^[\w -]+$/.test(value)) return undefined;
  const available = fontPackage(value);
  if (available) fonts.add(value);
  else note('font', code(value));
  return `"${available?.family ?? value}", sans-serif`;
}

function moveToVariables(style: Style, prefix: string, define: (name: string, value: string) => void): Style {
  const moved: Style = {};
  for (const screen of ['base', 'tablet', 'mobile'] as const) {
    const css = style[screen];
    if (!css) continue;
    moved[screen] = Object.fromEntries(
      Object.entries(css).map(([property, value]) => {
        const name = [prefix, property.replace(/^font-/, ''), ...(screen === 'base' ? [] : [screen])].join('-');
        define(name, value);
        return [property, `var(--${name})`];
      }),
    );
  }
  return moved;
}

function readGlobalVariable(variable: unknown, fonts: Set<string>, note: Note): string | undefined {
  if (!isJson(variable) || !isJson(variable.value)) return undefined;
  const { value } = variable.value;
  switch (variable.type) {
    case 'global-color-variable':
      return color(value);
    case 'global-font-variable':
      return fontFamily(value, fonts, note);
    case 'global-size-variable':
      return size(value);
    default:
      return undefined;
  }
}

function wholeNumber(value: unknown): number | undefined {
  const parsed = Number(text(value));
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function gap(value: unknown): string | undefined {
  if (!isJson(value)) return undefined;
  const row = length(value.row ?? value.size, value.unit ?? 'px');
  const column = length(value.column ?? value.size, value.unit ?? 'px');
  if (!row || !column) return undefined;
  return row === column ? row : `${row} ${column}`;
}
