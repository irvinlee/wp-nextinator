import type { Definition } from './validator.ts';

export type Problem = { file: string; field?: string; message: string };

type Data = Record<string, unknown>;
type Empty = { file: string; field: string; item: string; reasons: string[] };

/** Checks the rules in README.md that the schema can't express, because they compare fields, items or files. */
export function createRules(problems: Problem[]): {
  add(file: string, kind: Definition, data: unknown): void;
  finish(): void;
} {
  const addresses = new Map<string, string>();
  const assetUrls = new Map<unknown, number>();
  const parents = new Map<string, string>();
  const empty: Empty[] = [];
  let explained: Set<string> | undefined;

  const addAddress = (file: string, field: string, address: unknown) => {
    if (typeof address !== 'string') return;
    const owner = addresses.get(address);
    if (owner) problems.push({ file, field, message: `is ${JSON.stringify(address)}, which ${owner} already has` });
    else addresses.set(address, file);
  };

  const addItem = (file: string, kind: Definition, data: Data) => {
    const { id, status, path, parent } = data;
    const oldPaths = listOf(data.oldPaths);
    addAddress(file, 'path', path);
    oldPaths.forEach((address, index) => {
      addAddress(file, `oldPaths[${index}]`, address);
    });
    if (path === null && oldPaths.length) {
      problems.push({ file, field: 'oldPaths', message: 'must be empty, because there is no path to redirect to' });
    }

    const explain = (field: string, ...reasons: string[]) => {
      if (data[field] === null) empty.push({ file, field, item: `${kind} ${id}`, reasons });
    };
    if (kind === 'media') explain('file', 'missing-file', 'unreadable-file');
    if (kind === 'post' || kind === 'page') {
      explain('saved', 'page-not-saved');
      if (status === 'publish') explain('path', 'address-taken');
      else if (typeof path === 'string') {
        problems.push({
          file,
          field: 'path',
          message: `must be null, because the status is ${JSON.stringify(status)}`,
        });
      }
      const pages = isObject(data.saved) ? data.saved.html : undefined;
      if (Array.isArray(pages) && typeof data.pageCount === 'number' && pages.length !== data.pageCount) {
        problems.push({
          file,
          field: 'pageCount',
          message: `is ${data.pageCount}, but saved.html has ${pages.length}`,
        });
      }
    }
    if (typeof parent === 'number') parents.set(file, file.replace(/\d+(?=\.json$)/, String(parent)));
  };

  return {
    add(file, kind, data) {
      if (kind === 'assets') {
        listOf(data).forEach((asset, index) => {
          const url = isObject(asset) ? asset.url : undefined;
          const first = assetUrls.get(url);
          if (first === undefined) assetUrls.set(url, index);
          else if (url !== undefined) {
            problems.push({ file, field: `[${index}].url`, message: `is the same as [${first}].url` });
          }
        });
      } else if (kind === 'problems') {
        explained = new Set();
        for (const problem of listOf(data)) {
          if (isObject(problem) && isObject(problem.item)) {
            explained.add(`${problem.item.kind} ${problem.item.id} ${problem.kind}`);
          }
        }
      } else if (kind === 'archives') {
        listOf(isObject(data) ? data.dates : undefined).forEach((archive, index) => {
          addAddress(file, `dates[${index}].path`, isObject(archive) ? archive.path : undefined);
        });
      } else if (isObject(data)) addItem(file, kind, data);
    },

    finish() {
      for (const { file, field, item, reasons } of empty) {
        if (explained && !reasons.some((reason) => explained?.has(`${item} ${reason}`))) {
          const message = `is null, but problems.json has no ${reasons.join(' or ')} problem for this item`;
          problems.push({ file, field, message });
        }
      }
      for (const file of findLoops(parents)) {
        problems.push({ file, field: 'parent', message: 'leads back to this item' });
      }
    },
  };
}

/** Returns one item of each loop. */
function findLoops(parents: Map<string, string>): string[] {
  const loops: string[] = [];
  const checked = new Set<string>();
  for (const start of parents.keys()) {
    const chain = new Set<string>();
    let item: string | undefined = start;
    while (item !== undefined && !checked.has(item) && !chain.has(item)) {
      chain.add(item);
      item = parents.get(item);
    }
    if (item !== undefined && chain.has(item)) loops.push(item);
    for (const seen of chain) checked.add(seen);
  }
  return loops;
}

function listOf(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export function isObject(value: unknown): value is Data {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
