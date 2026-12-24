// Passes the saved Elementor pages to wp2emdash's Elementor reader.
// How to run it: docs/research/wp2emdash-elementor-reader.md
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const clone = process.argv[2];
if (!clone) {
  console.error("Usage: node --import tsx read-pages.mjs <wp2emdash clone>");
  process.exit(2);
}

const load = (file) => import(pathToFileURL(resolve(clone, file)).href);
const { adaptElementor, elementorDesign, elementorElements, elementorKit } = await load("src/adapters/elementor/index.ts");
const { Keys } = await load("src/ir/portable-text.ts");

const savedData = join(import.meta.dirname, "../test-sites/elementor-data");
const output = join(import.meta.dirname, "output");
const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));
const writeJson = (file, data) => writeFile(file, `${JSON.stringify(data, null, 2)}\n`);

for (const site of ["old", "new"]) {
  const siteOutput = join(output, site);
  await rm(siteOutput, { recursive: true, force: true });
  await mkdir(siteOutput, { recursive: true });

  const kit = elementorKit((await readJson(join(savedData, site, "site.json"))).kit_settings);
  await writeJson(join(siteOutput, "site-design.json"), elementorDesign(kit));

  for (const file of (await readdir(join(savedData, site, "pages"))).sort()) {
    const page = await readJson(join(savedData, site, "pages", file));
    const result = adaptElementor(elementorElements(JSON.stringify(page.elements)), {
      kind: "page",
      keys: new Keys(`${page.id.toString(36)}_`),
      popupFor: () => undefined,
      postCount: 0,
      kit,
      postId: page.id,
      title: page.title,
    });
    await writeJson(join(siteOutput, file), result);
    console.log(`${site}/${page.slug}: ${result.sections.length} sections, ${result.diagnostics.length} messages`);
  }
}
