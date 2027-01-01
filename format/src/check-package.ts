import { lstat, readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { createRules, isObject, type Problem } from './rules.ts';
import { createValidator, type Definition, type FileLink, type ItemLink } from './validator.ts';

export type { Problem };

export const FORMAT_VERSION = 1;

/** PHP's own limit for JSON, so WordPress can't produce more. */
const MAX_DEPTH = 512;

const SINGLE_FILES = new Map<string, Definition>([
  ['manifest.json', 'manifest'],
  ['site.json', 'site'],
  ['archives.json', 'archives'],
  ['problems.json', 'problems'],
  ['assets.json', 'assets'],
  ['elementor.json', 'elementor'],
  ['block-theme.json', 'block-theme'],
]);
const REQUIRED_FILES = ['site.json', 'archives.json', 'problems.json', 'assets.json'];

const ITEM_FOLDERS = new Map<string, Definition>([
  ['posts', 'post'],
  ['pages', 'page'],
  ['categories', 'category'],
  ['tags', 'tag'],
  ['authors', 'author'],
  ['media', 'media'],
  ['menus', 'menu'],
  ['elementor-templates', 'elementor-template'],
  ['reusable-blocks', 'reusable-block'],
]);

const DESIGN_FILES = ['elementor.json', 'block-theme.json'];

type Links = { items: (ItemLink & { file: string })[]; files: (FileLink & { file: string })[] };

/** One line that is safe to print, because text from a package could otherwise control the terminal. */
export function describeProblem({ file, field, message }: Problem): string {
  return `${file}: ${field ? `${field} ` : ''}${message}`.replace(
    /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu,
    (character) => `\\u{${character.codePointAt(0)?.toString(16)}}`,
  );
}

/** Checks an unpacked export package. An empty list means that it is correct. */
export async function checkPackage(folder: string): Promise<Problem[]> {
  const problems: Problem[] = [];
  const manifestFile = await lstat(join(folder, 'manifest.json')).catch(() => undefined);
  if (!manifestFile?.isFile()) return [{ file: 'manifest.json', message: 'is missing' }];

  const manifest = await readJson(folder, 'manifest.json', problems);
  if (manifest === undefined) return problems;
  const version = isObject(manifest) ? manifest.formatVersion : undefined;
  if (Number.isInteger(version) && version !== FORMAT_VERSION) {
    const message = `is ${version}, but this version of wp-nextinator only reads ${FORMAT_VERSION}`;
    return [...problems, { file: 'manifest.json', field: 'formatVersion', message }];
  }

  const paths = await listFiles(folder, problems);
  const validate = createValidator();
  const rules = createRules(problems);
  const links: Links = { items: [], files: [] };
  const found = new Map<string, number>();
  const itemPaths = new Set<string>();
  const dataPaths = new Set<string>();

  for (const path of paths) {
    const itemFolder = /^([a-z-]+)\/([1-9]\d*)\.json$/.exec(path);
    const definition = SINGLE_FILES.get(path) ?? ITEM_FOLDERS.get(itemFolder?.[1] ?? '');
    if (!definition) continue;
    dataPaths.add(path);
    if (itemFolder) itemPaths.add(path);

    const data = path === 'manifest.json' ? manifest : await readJson(folder, path, problems);
    if (data === undefined) continue;
    const { errors, items, files } = validate(definition, data);
    for (const { field, message } of errors) problems.push({ file: path, field: fieldName(field), message });
    for (const link of items) links.items.push({ ...link, file: path });
    for (const link of files) links.files.push({ ...link, file: path });
    rules.add(path, definition, data);

    if (!itemFolder || !isObject(data)) continue;
    const [, name = '', id] = itemFolder;
    if (Number.isInteger(data.id) && String(data.id) !== id) {
      problems.push({ file: path, field: 'id', message: `is ${data.id}, but the file is named ${id}.json` });
    }
    const counted = name === 'posts' || name === 'pages' ? `${name}.${data.status}` : name;
    found.set(counted, (found.get(counted) ?? 0) + 1);
    if (name === 'media') await checkFileSize(folder, path, data, paths, problems);
  }

  const designFiles = filesForSoftware(manifest);
  for (const path of [...REQUIRED_FILES, ...(designFiles ?? [])]) {
    if (!paths.has(path)) problems.push({ file: path, message: 'is missing' });
  }
  for (const path of DESIGN_FILES) {
    if (designFiles && !designFiles.includes(path) && paths.has(path)) {
      problems.push({
        file: path,
        message: "shouldn't be here, because manifest.json says that the site doesn't use it",
      });
    }
  }
  rules.finish();
  checkLinks(links, paths, itemPaths, problems);
  checkCounts(manifest, found, problems);

  const linked = new Set(links.files.map(({ path }) => path));
  for (const path of paths) {
    if (!dataPaths.has(path) && !linked.has(path)) {
      problems.push({ file: path, message: "isn't part of the format, and nothing in the package refers to it" });
    }
  }
  return problems;
}

async function listFiles(folder: string, problems: Problem[]): Promise<Set<string>> {
  const paths: string[] = [];
  const pending = [''];
  for (let parent = pending.pop(); parent !== undefined; parent = pending.pop()) {
    const entries = await readdir(join(folder, parent), { withFileTypes: true }).catch((error) => {
      problems.push({ file: parent || '.', message: `can't be read: ${errorCode(error)}` });
      return [];
    });
    for (const entry of entries) {
      const path = `${parent}${entry.name}`;
      if (entry.isDirectory()) pending.push(`${path}/`);
      else if (entry.isFile()) paths.push(path);
      else problems.push({ file: path, message: 'is a link or a special file. Packages can only hold normal files' });
    }
  }
  return new Set(paths.sort());
}

async function readJson(folder: string, path: string, problems: Problem[]): Promise<unknown> {
  let data: unknown;
  try {
    const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(await readFile(join(folder, path)));
    data = JSON.parse(text);
  } catch (error) {
    const isInvalid = error instanceof SyntaxError || error instanceof TypeError;
    const message = isInvalid ? `isn't valid JSON in UTF-8: ${error.message}` : `can't be read: ${errorCode(error)}`;
    problems.push({ file: path, message });
    return undefined;
  }
  if (isTooDeep(data)) {
    problems.push({ file: path, message: `is nested too deeply. The limit is ${MAX_DEPTH} levels` });
    return undefined;
  }
  return data;
}

function isTooDeep(data: unknown): boolean {
  const isContainer = (value: unknown) => typeof value === 'object' && value !== null;
  let level = [data].filter(isContainer);
  for (let depth = 1; level.length > 0; depth++) {
    if (depth > MAX_DEPTH) return true;
    level = level.flatMap((container) => Object.values(container as object).filter(isContainer));
  }
  return false;
}

function errorCode(error: unknown): string {
  if (error instanceof Error) return 'code' in error ? String(error.code) : error.message;
  return String(error);
}

async function checkFileSize(
  folder: string,
  path: string,
  { file, bytes }: Record<string, unknown>,
  paths: Set<string>,
  problems: Problem[],
): Promise<void> {
  if (typeof file !== 'string') {
    if (file === null && typeof bytes === 'number') {
      problems.push({ file: path, field: 'bytes', message: 'must be null, because there is no file' });
    }
    return;
  }
  if (!paths.has(file)) return;
  try {
    const { size } = await stat(join(folder, file));
    if (bytes !== size) problems.push({ file: path, field: 'bytes', message: `is ${bytes}, but ${file} has ${size}` });
  } catch (error) {
    problems.push({ file, message: `can't be read: ${errorCode(error)}` });
  }
}

function filesForSoftware(manifest: unknown): string[] | undefined {
  const software = isObject(manifest) ? manifest.software : undefined;
  if (!isObject(software)) return undefined;
  const builders = Array.isArray(software.pageBuilders) ? software.pageBuilders : [];
  return [
    ...(builders.some((builder) => isObject(builder) && builder.slug === 'elementor') ? ['elementor.json'] : []),
    ...(software.isBlockTheme === true ? ['block-theme.json'] : []),
  ];
}

function checkLinks(links: Links, paths: Set<string>, itemPaths: Set<string>, problems: Problem[]): void {
  const folders = new Map([...ITEM_FOLDERS].map(([folder, kind]) => [kind as string, folder]));
  for (const { file, field, kind, id } of links.items) {
    const target = `${folders.get(kind)}/${id}.json`;
    if (folders.has(kind) && !itemPaths.has(target)) {
      problems.push({
        file,
        field: fieldName(field),
        message: `refers to ${kind} ${id}, but ${target} isn't in the package`,
      });
    }
  }
  for (const { file, field, path } of links.files) {
    if (!paths.has(path)) {
      problems.push({
        file,
        field: fieldName(field),
        message: `refers to ${JSON.stringify(path)}, which isn't in the package`,
      });
    }
  }
}

const COUNTED_FOLDERS = new Map([
  ['elementorTemplates', 'elementor-templates'],
  ['reusableBlocks', 'reusable-blocks'],
]);

function checkCounts(manifest: unknown, found: Map<string, number>, problems: Problem[]): void {
  const counts = isObject(manifest) && isObject(manifest.counts) ? manifest.counts : {};
  const check = (field: string, expected: unknown, actual = 0) => {
    if (typeof expected === 'number' && expected !== actual) {
      const message = `is ${expected}, but the package has ${actual}`;
      problems.push({ file: 'manifest.json', field: `counts.${field}`, message });
    }
  };
  for (const [name, expected] of Object.entries(counts)) {
    if (isObject(expected)) {
      for (const [status, count] of Object.entries(expected)) {
        check(`${name}.${status}`, count, found.get(`${name}.${status}`));
      }
    } else {
      check(name, expected, found.get(COUNTED_FOLDERS.get(name) ?? name));
    }
  }
}

/** `/items/0/label` becomes `items[0].label`. */
function fieldName(pointer: string): string {
  return pointer
    .split('/')
    .slice(1)
    .map((part) => part.replaceAll('~1', '/').replaceAll('~0', '~'))
    .reduce((name, part) => (/^\d+$/.test(part) ? `${name}[${part}]` : name ? `${name}.${part}` : part), '');
}
