import { isFileAddress, isLinkAddress, isMenuAddress } from './address.ts';
import type { Css, Design, Look, Style } from './design.ts';
import type { PageContent } from './elements.ts';

/** `field` says where, such as `pages[0][2].link.href`. */
export type Problem = { field: string; message: string };

const NAME = /^[a-z0-9]+(-+[a-z0-9]+)*$/;
const CSS_PROPERTY = /^-?[a-z]+(-[a-z]+)*$/;
/** Could end the declaration, the rule or the style element, or hide something from these checks. */
const UNSAFE_IN_CSS = /[<>{};\\]|\/\*|[\p{Cc}]/u;
/** Load a file without `url()`, or run code in old browsers. */
const UNSAFE_FUNCTION = /(?<![a-z-])(-[a-z]+-)?(image-set|image|src|cross-fade|element|paint|expression)\(/i;

/**
 * Says why a style can't be used, or `undefined` if it can. Readers call this
 * for values from the package, to leave out and report the ones that fail.
 */
export function cssProblem(property: string, value: string, design: Design): string | undefined {
  if (!CSS_PROPERTY.test(property)) return `isn't a CSS property`;
  return cssValueProblem(value, design);
}

function cssValueProblem(value: string, design: Design): string | undefined {
  if (value.trim() === '') return 'is empty';
  if (UNSAFE_IN_CSS.test(value) || UNSAFE_FUNCTION.test(value) || !isClosed(value)) return `isn't safe: ${value}`;

  const files = [...value.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^"')]*?))\s*\)/gi)];
  if (files.length !== [...value.matchAll(/url\(/gi)].length) return `isn't safe: ${value}`;
  const wrong = files
    .map(([, double, single, plain]) => double ?? single ?? plain ?? '')
    .find((a) => !isFileAddress(a));
  if (wrong !== undefined) return `has a file address that isn't allowed: ${wrong}`;

  for (const [, name] of value.matchAll(/var\(\s*([^\s,)]*)/gi)) {
    if (!design.variables.some((variable) => `--${variable.name}` === name)) return `uses ${name}, which isn't shared`;
  }
  return undefined;
}

/** Whether all quotes and brackets are closed. Otherwise, the value would swallow what comes after it. */
function isClosed(value: string): boolean {
  const open: string[] = [];
  let quote: string | undefined;
  for (const character of value) {
    if (quote) {
      if (character === quote) quote = undefined;
    } else if (character === '"' || character === "'") quote = character;
    else if (character === '(') open.push(')');
    else if (character === '[') open.push(']');
    else if ((character === ')' || character === ']') && open.pop() !== character) return false;
  }
  return !quote && open.length === 0;
}

/** Checks what the types can't: names, references and text that comes from the package. */
export function checkDesign(design: Design): Problem[] {
  const problems: Problem[] = [];
  const report = (field: string, message: string) => problems.push({ field, message });

  for (const list of ['screens', 'variables', 'classes'] as const) {
    checkNames(
      design[list].map(({ name }, index) => ({ field: `${list}[${index}].name`, name })),
      report,
    );
  }
  design.screens.forEach(({ min, max }, index) => {
    if (min === undefined && max === undefined) report(`screens[${index}]`, 'needs a `min` or a `max`');
    if (min !== undefined && max !== undefined && min > max) report(`screens[${index}]`, 'covers no width');
  });
  design.variables.forEach(({ value }, index) => {
    const problem = cssValueProblem(value, design);
    if (problem) report(`variables[${index}].value`, problem);
  });
  design.classes.forEach(({ style }, index) => {
    checkStyle(style, `classes[${index}].style`, design, report);
  });
  for (const [target, look] of Object.entries(design.defaults)) checkLook(look, `defaults.${target}`, design, report);
  return problems;
}

/** Checks what the types can't. HTML isn't checked here. */
export function checkPageContent(content: PageContent, design: Design): Problem[] {
  const problems: Problem[] = [];
  const report: Report = (field, message) => problems.push({ field, message });
  const ids: NamedField[] = [];
  const htmlIds: NamedField[] = [];

  const visit = (value: unknown, field: string): void => {
    if (Array.isArray(value)) {
      value.forEach((item, index) => {
        visit(item, `${field}[${index}]`);
      });
      return;
    }
    if (typeof value !== 'object' || value === null) return;

    for (const [key, inside] of Object.entries(value)) {
      const place = `${field}.${key}`;
      if (key === 'parts') {
        for (const [part, look] of Object.entries(inside)) checkLook(look as Look, `${place}.${part}`, design, report);
      } else if (key === 'screens') {
        for (const name of Object.keys(inside)) checkScreen(name, place, design, report);
      } else if (key === 'accordionOn' || key === 'collapsedOn') {
        for (const name of inside) checkScreen(name, place, design, report);
      } else if (key === 'id') {
        ids.push({ field: place, name: inside });
      } else if (key === 'htmlId') {
        htmlIds.push({ field: place, name: inside });
      } else if (key in ADDRESS_FIELDS) {
        if (!ADDRESS_FIELDS[key]?.(inside)) report(place, `has an address that isn't allowed: ${inside}`);
      } else {
        visit(inside, place);
      }
    }
  };

  if (content.style) checkStyle(content.style, 'style', design, report);
  visit(content.pages, 'pages');
  checkNames(ids, report);
  checkUnique(htmlIds, report);
  for (const { field, name } of htmlIds) if (/^$|\s/.test(name)) report(field, `isn't a valid HTML ID: "${name}"`);
  return problems;
}

type Report = (field: string, message: string) => void;
type NamedField = { field: string; name: string };

const ADDRESS_FIELDS: Record<string, (address: string) => boolean> = {
  href: isLinkAddress,
  src: isFileAddress,
  menu: isMenuAddress,
};

function checkNames(names: NamedField[], report: Report): void {
  for (const { field, name } of names) {
    if (!NAME.test(name)) report(field, `can only have lowercase letters, digits and hyphens: ${name}`);
  }
  checkUnique(names, report);
}

function checkUnique(names: NamedField[], report: Report): void {
  const seen = new Set<string>();
  for (const { field, name } of names) {
    if (seen.has(name)) report(field, `is used twice: ${name}`);
    seen.add(name);
  }
}

function checkLook({ classes = [], style = [] }: Look, field: string, design: Design, report: Report): void {
  for (const name of classes) {
    if (!design.classes.some((shared) => shared.name === name)) {
      report(`${field}.classes`, `names a class that isn't shared: ${name}`);
    }
  }
  checkStyle(style, `${field}.style`, design, report);
}

function checkStyle(style: Style, field: string, design: Design, report: Report): void {
  style.forEach(({ screen, css }, index) => {
    if (screen !== undefined) checkScreen(screen, `${field}[${index}].screen`, design, report);
    for (const [property, value] of Object.entries(css satisfies Css)) {
      const problem = cssProblem(property, value, design);
      if (problem) report(`${field}[${index}].css.${property}`, problem);
    }
  });
}

function checkScreen(name: string, field: string, design: Design, report: Report): void {
  if (!design.screens.some((screen) => screen.name === name)) report(field, `names an unknown screen: ${name}`);
}
