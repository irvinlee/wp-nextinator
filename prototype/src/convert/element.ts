import type { Css, PageNode } from '../page-format.ts';
import type { Settings } from './settings.ts';
import type { Note, Site } from './site.ts';
import type { Json } from './values.ts';

export type SavedElement = {
  id: string;
  /** `widgetType` for widgets, `elType` for everything else. */
  type: string;
  isWidget: boolean;
  elements: unknown;
  styles: Json;
};

export type Reading = {
  element: SavedElement;
  settings: Settings;
  site: Site;
  note: Note;
  /** Styles the surrounding layout gives this element. */
  placement: Css;
  readChildren: (placement?: Css) => PageNode[];
};

/** Reads one type of element, or returns undefined when it can't. */
export type ElementReader = (reading: Reading) => PageNode | undefined;
