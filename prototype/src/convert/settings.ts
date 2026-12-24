import type { Css, Style } from '../page-format.ts';
import { isEmpty, isJson, type Json } from './values.ts';

type Parse<T> = (value: unknown) => T | undefined;

/**
 * Reads an element's settings and remembers which ones were understood, so that
 * the rest can be reported.
 */
export class Settings {
  readonly #saved: Set<string>;
  readonly #values: Map<string, unknown>;
  readonly #globals: Map<string, unknown>;
  readonly #items: { key: string; settings: Settings }[] = [];

  constructor(values: unknown) {
    const { __globals__: globals, ...own } = isJson(values) ? values : ({} as Json);
    this.#saved = new Set(Object.keys(own).filter((key) => own[key] !== undefined && own[key] !== null));
    this.#values = new Map(Object.entries(own).filter(([, value]) => !isEmpty(value)));
    this.#globals = new Map(Object.entries(isJson(globals) ? globals : {}).filter(([, value]) => !isEmpty(value)));
  }

  /** False when Elementor uses its default. A setting that someone emptied is still saved. */
  has(key: string): boolean {
    return this.#saved.has(key);
  }

  take<T>(key: string, parse: Parse<T>): T | undefined {
    const parsed = this.#values.has(key) ? parse(this.#values.get(key)) : undefined;
    if (parsed !== undefined) this.#values.delete(key);
    return parsed;
  }

  takeGlobal<T>(key: string, parse: Parse<T>): T | undefined {
    const parsed = this.#globals.has(key) ? parse(this.#globals.get(key)) : undefined;
    if (parsed !== undefined) {
      this.#globals.delete(key);
      this.#values.delete(key);
    }
    return parsed;
  }

  /** Reads a setting with its tablet and mobile values. */
  style(key: string, parse: Parse<Css>, parseGlobal?: Parse<Css>): Style {
    const read = (name: string) => (parseGlobal && this.takeGlobal(name, parseGlobal)) ?? this.take(name, parse);
    const style: Style = {};
    const base = read(key);
    const tablet = read(`${key}_tablet`);
    const mobile = read(`${key}_mobile`);
    if (base) style.base = base;
    if (tablet) style.tablet = tablet;
    if (mobile) style.mobile = mobile;
    return style;
  }

  /** Reads a list of items, such as tabs. */
  items(key: string, defaultItems: Json[]): Settings[] {
    const saved = this.take(key, (value) => (Array.isArray(value) ? value : undefined)) ?? [];
    const list = this.has(key) ? saved : defaultItems;
    return list.map((item, index) => {
      const settings = new Settings(item);
      this.#items.push({ key: `${key}[${index}]`, settings });
      return settings;
    });
  }

  ignore(...keys: string[]): void {
    for (const key of keys) this.#values.delete(key);
  }

  remaining(): [key: string, value: unknown][] {
    return [
      ...this.#values,
      ...[...this.#globals].map(([key, value]): [string, unknown] => [`__globals__.${key}`, value]),
      ...this.#items.flatMap(({ key, settings }) =>
        settings.remaining().map(([name, value]): [string, unknown] => [`${key}.${name}`, value]),
      ),
    ];
  }
}
