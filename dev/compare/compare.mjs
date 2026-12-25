import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire('/app/package.json')('playwright');

const SCREENS = [
  { width: 1280, height: 800 },
  { width: 390, height: 844 },
];
const CONTENT = {
  original: '.elementor',
  prototype: 'main > :not(style)',
  focusreactive: 'main > :not(:first-child)',
};
const WHOLE_PAGE = 'body';
const PAGES = [
  oldSitePage('old-our-story', '/'),
  oldSitePage('old-our-menu', '/our-menu/'),
  newSitePage('new-our-story', '/'),
  newSitePage('new-our-menu', '/our-menu/'),
  newSitePage('new-visit-us', '/visit-us/'),
  newSitePage('new-catering', '/catering/'),
  ...[
    '/',
    '/our-menu/',
    '/visit-us/',
    '/catering/',
    '/sample-page/',
    '/hello-world/',
    '/cardamom-buns-are-back/',
    '/closed-for-the-holidays/',
    '/how-we-feed-our-starter/',
  ].map(wholePage),
];
/** A pixel differs when one of its color channels is off by more than this, out of 255. */
const COLOR_TOLERANCE = 32;
/** Smaller shifts, in pixels, aren't reported. */
const POSITION_TOLERANCE = 1;

function oldSitePage(name, path) {
  return { name, versions: { original: `http://localhost:8081${path}`, prototype: `http://localhost:3000/old${path}` } };
}

function newSitePage(name, path) {
  return {
    name,
    versions: {
      original: `http://localhost:8082${path}`,
      prototype: `http://localhost:3000/new${path}`,
      focusreactive: `http://localhost:3031${path}`,
    },
  };
}

/** With the header, footer and page title, which the prototype leaves out. */
function wholePage(path) {
  const { original, focusreactive } = newSitePage('', path).versions;
  const slug = path.replaceAll('/', '') || 'our-story';
  return { name: `whole-${slug}`, isWhole: true, versions: { original, focusreactive } };
}

async function openPage(browser, url, screen) {
  const page = await browser.newPage({ viewport: screen });
  const response = await page.goto(url, { waitUntil: 'networkidle' });
  if (!response.ok()) throw new Error(`${url} returned ${response.status()}`);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((image) => image.decode()));
  });
  return page;
}

function readContent(selector) {
  const roots = [...document.querySelectorAll(selector)];
  const boxes = roots.map((root) => root.getBoundingClientRect());
  const top = Math.min(...boxes.map((box) => box.top)) + window.scrollY;
  const bottom = Math.max(...boxes.map((box) => box.bottom)) + window.scrollY;
  const toBox = ({ left, top: boxTop, width, height }) => ({
    x: left,
    y: boxTop + window.scrollY - top,
    width,
    height,
  });

  const context = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
  const toRgb = (color) => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    return [...context.getImageData(0, 0, 1, 1).data].join(' ');
  };
  const toPath = (link) => link.replace(window.location.origin, '').replace(/^\/(old|new)(?=\/)/, '').replace(/(?<=.)\/$/, '');

  const toRange = (nodes) => {
    const range = document.createRange();
    range.setStartBefore(nodes[0]);
    range.setEndAfter(nodes.at(-1));
    return range;
  };
  /** React splits one text into several neighbouring text nodes, WordPress doesn't. */
  const readTextRuns = (element) => {
    const runs = [[]];
    for (const node of element.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) runs.at(-1).push(node);
      else if (node.nodeType === Node.ELEMENT_NODE) runs.push([]);
    }
    return runs.filter((nodes) => nodes.some((node) => node.data.trim()));
  };

  const texts = [];
  for (const element of roots.flatMap((root) => [root, ...root.querySelectorAll('*')])) {
    if (element.closest('style, script, noscript')) continue;
    const style = getComputedStyle(element);
    for (const nodes of readTextRuns(element)) {
      texts.push({
        text: nodes.map((node) => node.data).join('').replace(/\s+/g, ' ').trim(),
        box: toBox(toRange(nodes).getBoundingClientRect()),
        style: {
          color: toRgb(style.color),
          font: style.fontFamily.split(',')[0].replaceAll('"', '').replace(/ Variable$/, ''),
          size: style.fontSize,
          weight: style.fontWeight,
          italic: style.fontStyle,
          underline: style.textDecorationLine,
        },
        link: toPath(element.closest('a')?.getAttribute('href') ?? ''),
        heading: element.closest('h1, h2, h3, h4, h5, h6')?.tagName ?? '',
      });
    }
  }
  const images = roots
    .flatMap((root) => [...root.querySelectorAll('img')])
    .map((image) => ({ alt: image.alt, box: toBox(image.getBoundingClientRect()) }));
  return { top, height: bottom - top, texts, images };
}

const isVisible = ({ box }) => box.width > 0 && box.height > 0;

async function readTabs(page, selector) {
  const tabs = page.locator(selector).getByRole('tab').filter({ visible: true });
  const results = [];
  for (let index = 0; index < (await tabs.count()); index++) {
    await tabs.nth(index).click();
    await page.waitForTimeout(600);
    const { texts } = await page.evaluate(readContent, selector);
    results.push(texts.filter(isVisible).map(({ text }) => text));
  }
  return results;
}

async function capture(browser, page, version, screen) {
  const tab = await openPage(browser, page.versions[version], screen);
  const selector = page.isWhole ? WHOLE_PAGE : CONTENT[version];
  const content = await tab.evaluate(readContent, selector);
  const screenshot = await tab.screenshot({
    path: `/output/screenshots/${page.name}-${screen.width}-${version}.png`,
    fullPage: true,
    clip: { x: 0, y: Math.round(content.top), width: screen.width, height: Math.round(content.height) },
  });
  const tabs = await readTabs(tab, selector);
  const title = await tab.title();
  await tab.close();
  return { ...content, title, tabs, screenshot: `data:image/png;base64,${screenshot.toString('base64')}` };
}

async function countDifferentPixels([original, converted, tolerance]) {
  const [first, second] = await Promise.all(
    [original, converted].map(async (source) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      return image;
    }),
  );
  const width = Math.max(first.width, second.width);
  const height = Math.max(first.height, second.height);
  const [a, b] = [first, second].map((image) => {
    const context = new OffscreenCanvas(width, height).getContext('2d');
    context.drawImage(image, 0, 0);
    return context.getImageData(0, 0, width, height).data;
  });
  let different = 0;
  for (let i = 0; i < a.length; i += 4) {
    if ([0, 1, 2, 3].some((channel) => Math.abs(a[i + channel] - b[i + channel]) > tolerance)) different++;
  }
  return (different / (width * height)) * 100;
}

function compareBoxes(original, converted) {
  const changes = {};
  for (const side of ['x', 'y', 'width', 'height']) {
    const change = converted[side] - original[side];
    if (Math.abs(change) > POSITION_TOLERANCE) changes[side] = Number(change.toFixed(1));
  }
  return changes;
}

function compareItems(originals, converted, key, compare) {
  const remaining = [...converted];
  const missing = [];
  const changed = [];
  for (const original of originals) {
    const index = remaining.findIndex((item) => item[key] === original[key]);
    if (index === -1) {
      missing.push(original[key]);
      continue;
    }
    const [match] = remaining.splice(index, 1);
    const changes = compare(original, match);
    if (Object.keys(changes).length > 0) changed.push({ [key]: original[key], ...changes });
  }
  return { missing, added: remaining.map((item) => item[key]), changed };
}

function compareTexts(original, converted) {
  const changes = compareBoxes(original.box, converted.box);
  for (const [name, value] of Object.entries(original.style)) {
    if (converted.style[name] !== value) changes[name] = `${value} -> ${converted.style[name]}`;
  }
  for (const name of ['link', 'heading']) {
    if (converted[name] !== original[name]) changes[name] = `${original[name]} -> ${converted[name]}`;
  }
  return changes;
}

/** Hidden texts, such as closed tabs, only need to be there. Elementor also repeats tab titles as hidden copies. */
function compareAllTexts(originals, converted) {
  const result = compareItems(originals.filter(isVisible), converted.filter(isVisible), 'text', compareTexts);
  const convertedTexts = new Set(converted.map(({ text }) => text));
  const hidden = originals.filter((item) => !isVisible(item)).map(({ text }) => text);
  return { ...result, missingHidden: hidden.filter((text) => !convertedTexts.has(text)) };
}

async function saveSideBySide(browser, name, screen, captures) {
  const width = Math.min(screen.width, 640);
  const columns = Object.entries(captures).map(
    ([version, { screenshot }]) => `<figure><figcaption>${version}</figcaption><img src="${screenshot}" width="${width}"></figure>`,
  );
  const page = await browser.newPage({ viewport: { width: columns.length * (width + 16) + 16, height: 400 } });
  await page.setContent(`<style>
    body { margin: 16px; display: flex; gap: 16px; align-items: flex-start; background: #ddd; font: 600 18px sans-serif }
    figure { margin: 0 } figcaption { padding-bottom: 8px } img { display: block }
  </style>${columns.join('')}`);
  await page.screenshot({ path: `/output/side-by-side/${name}-${screen.width}.png`, fullPage: true });
  await page.close();
}

const launchOptions = existsSync('/compare/browser.json')
  ? JSON.parse(readFileSync('/compare/browser.json', 'utf8')).browser.launchOptions
  : {};
const browser = await chromium.launch({ channel: 'chromium', ...launchOptions });
const calculator = await browser.newPage();
const measurements = [];

for (const page of PAGES) {
  for (const screen of SCREENS) {
    const versions = Object.keys(page.versions);
    const results = await Promise.all(versions.map((version) => capture(browser, page, version, screen)));
    const captures = Object.fromEntries(versions.map((version, index) => [version, results[index]]));
    await saveSideBySide(browser, page.name, screen, captures);
    const { original, ...converted } = captures;
    for (const [version, result] of Object.entries(converted)) {
      const percentage = await calculator.evaluate(countDifferentPixels, [original.screenshot, result.screenshot, COLOR_TOLERANCE]);
      measurements.push({
        page: page.name,
        width: screen.width,
        version,
        differentPixels: `${percentage.toFixed(3)}%`,
        height: { original: original.height, converted: result.height },
        title: { original: original.title, converted: result.title },
        texts: compareAllTexts(original.texts, result.texts),
        images: compareItems(original.images, result.images, 'alt', (a, b) => compareBoxes(a.box, b.box)),
        tabs: { original: original.tabs, converted: result.tabs },
      });
    }
  }
}
await browser.close();

writeFileSync('/output/measurements.json', `${JSON.stringify(measurements, null, 2)}\n`);
console.table(
  measurements.map(({ page, width, version, differentPixels, texts, images, tabs }) => ({
    page,
    width,
    version,
    differentPixels,
    'texts missing/added/changed': [[...texts.missing, ...texts.missingHidden], texts.added, texts.changed]
      .map((list) => list.length)
      .join('/'),
    'images missing/added/changed': [images.missing, images.added, images.changed].map((list) => list.length).join('/'),
    tabs: tabs.original.length === 0 ? '-' : JSON.stringify(tabs.original) === JSON.stringify(tabs.converted) ? 'same' : 'different',
  })),
);
