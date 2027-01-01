/** The design that all pages share: what the site owner sets once, and every page uses. */
export type Design = {
  /** In the order in which they apply, so a later one wins where two overlap. */
  screens: Screen[];
  variables: Variable[];
  /** In the order in which they apply, so a later one wins. */
  classes: SharedClass[];
  /** How things look unless a class or an element's own style says otherwise. Also applies inside HTML. */
  defaults: Partial<Record<DefaultTarget, Look>>;
};

/** A range of screen widths in pixels, both ends included. A missing end has no limit. */
export type Screen = { name: string; min?: number; max?: number };

/** One shared color, font or size. Styles use it as `var(--name)`. */
export type Variable = { name: string; label: string; kind: 'color' | 'font' | 'size' | 'other'; value: string };

export type SharedClass = { name: string; label: string; style: Style };

export type DefaultTarget =
  | 'page'
  | 'paragraph'
  | 'link'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'button'
  | 'image'
  | 'caption'
  | 'quote'
  | 'code'
  | 'divider';

/** Names shared classes by their `name`. The own style wins over all of them. */
export type Look = { classes?: string[]; style?: Style };

export type Style = Rule[];

/**
 * Applies on every screen and in every state if it names none. Rules for a
 * screen win over rules without one, and then rules for a state do.
 */
export type Rule = { screen?: string; state?: State; css: Css };

/** `selected` is the open tab or accordion item. */
export type State = 'hover' | 'focus' | 'active' | 'selected';

/** CSS properties and their values. Files are written as `url(address)`. */
export type Css = Record<string, string>;
