import type { Css, Style } from '../page-format.ts';

export type Json = Record<string, unknown>;

export function isJson(value: unknown): value is Json {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Elementor saves unused settings as '', null, [] or an object with only empty values and a unit. */
export function isEmpty(value: unknown): boolean {
  if (value === undefined || value === null || value === '' || value === false) return true;
  if (Array.isArray(value)) return value.every(isEmpty);
  if (isJson(value)) {
    return Object.entries(value).every(([key, entry]) => key === 'unit' || key === 'isLinked' || isEmpty(entry));
  }
  return false;
}

const UNITS = ['px', '%', 'em', 'rem', 'vw', 'vh', 'fr', 'deg', 's', 'ms', 'ch'];

export function isSafeCss(value: string): boolean {
  return value.length < 500 && !/[<>{};\\@]|\/\*|expression|javascript:/i.test(value);
}

export function text(value: unknown): string | undefined {
  if (typeof value === 'string' && value !== '') return value;
  return typeof value === 'number' ? String(value) : undefined;
}

export function oneOf<T extends string>(...allowed: T[]) {
  return (value: unknown): T | undefined => allowed.find((option) => option === value);
}

export function color(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  return /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d.,%\s/]+\)|[a-z]+)$/i.test(value) ? value : undefined;
}

export function length(amount: unknown, unit: unknown): string | undefined {
  if (unit === 'auto') return 'auto';
  if (unit === 'custom') return typeof amount === 'string' && amount !== '' && isSafeCss(amount) ? amount : undefined;
  if (typeof unit !== 'string' || !UNITS.includes(unit)) return undefined;
  if (amount === '' || amount === null || !Number.isFinite(Number(amount))) return undefined;
  return Number(amount) === 0 ? '0' : `${Number(amount)}${unit}`;
}

/** A `{ size, unit }` setting. */
export function size(value: unknown): string | undefined {
  return isJson(value) ? length(value.size, value.unit ?? 'px') : undefined;
}

export function sizeAs(...properties: string[]) {
  return (value: unknown): Css | undefined => {
    const parsed = size(value);
    return parsed === undefined ? undefined : Object.fromEntries(properties.map((property) => [property, parsed]));
  };
}

type Side = 'top' | 'right' | 'bottom' | 'left';
const SIDES: Side[] = ['top', 'right', 'bottom', 'left'];

/** A `{ top, right, bottom, left, unit }` setting. Elementor ignores all of it when a side is empty. */
export function sidesAs(nameSide: (side: Side) => string, sides = SIDES) {
  return (value: unknown): Css | undefined => {
    if (!isJson(value)) return undefined;
    const css: Css = {};
    for (const side of sides) {
      const parsed = length(value[side], value.unit ?? 'px');
      if (parsed === undefined) return undefined;
      css[nameSide(side)] = parsed;
    }
    return css;
  };
}

const CORNERS = { top: 'top-left', right: 'top-right', bottom: 'bottom-right', left: 'bottom-left' };

export const cornersAs = sidesAs((side) => `border-${CORNERS[side]}-radius`);

export function keywordAs(property: string, keywords: Record<string, string>) {
  return (value: unknown): Css | undefined => {
    const css = typeof value === 'string' && Object.hasOwn(keywords, value) ? keywords[value] : undefined;
    return css === undefined ? undefined : { [property]: css };
  };
}

/** Later styles win. */
export function mergeStyles(...styles: (Style | undefined)[]): Style {
  const merged: Style = {};
  for (const style of styles) {
    for (const key of ['base', 'hover', 'tablet', 'mobile'] as const) {
      if (style?.[key] && Object.keys(style[key]).length > 0) merged[key] = { ...merged[key], ...style[key] };
    }
  }
  return merged;
}
