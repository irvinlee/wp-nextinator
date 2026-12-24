type FontPackage = { family: string; files: string[] };

const PACKAGES: Record<string, FontPackage> = {
  Lato: {
    family: 'Lato',
    files: ['400', '400-italic', '700', '700-italic'].map((name) => `@fontsource/lato/${name}.css`),
  },
  'Playfair Display': {
    family: 'Playfair Display Variable',
    files: ['wght', 'wght-italic'].map((name) => `@fontsource-variable/playfair-display/${name}.css`),
  },
};

export function fontPackage(name: string): FontPackage | undefined {
  return Object.hasOwn(PACKAGES, name) ? PACKAGES[name] : undefined;
}

export function fontsToCss(names: Iterable<string>): string {
  const files = [...names].sort().flatMap((name) => fontPackage(name)?.files ?? []);
  return files.map((file) => `@import "${file}";\n`).join('');
}
