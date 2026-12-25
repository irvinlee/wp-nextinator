import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import demo from './demo.mjs';

const { chromium } = createRequire('/app/package.json')('playwright');

const [name, gifOption] = process.argv.slice(2);
const files = {
  recording: '/tmp/recording.webm',
  video: `/output/${name}.mp4`,
  gif: `/output/${name}.gif`,
  contactSheet: '/output/contact-sheet.png',
  failure: '/output/failure.png',
};
const viewport = demo.viewport ?? { width: 1280, height: 720 };

const CONTACT_SHEET_COLUMNS = 4;
const CONTACT_SHEET_FRAMES = 24;

const FONT = 'font-family: "Liberation Sans", sans-serif';
const TITLE_STYLE = `position: fixed; inset: 0; box-sizing: border-box; padding: 8%; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 16px; text-align: center; background: #14213d; color: #fff; ${FONT}`;
const CAPTION_STYLE = `position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); width: max-content; max-width: 84%;
  box-sizing: border-box; padding: 12px 22px; border-radius: 10px; text-align: center; background: rgba(20, 33, 61, .94);
  color: #fff; font-size: 22px; line-height: 1.35; ${FONT}`;
const CLICK_STYLE = 'width: 30px; height: 30px; border-radius: 50%; background: rgba(252, 163, 17, .55)';

const escapeHtml = (text) => text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
const readingTime = (text) => Math.max(2000, 1000 + text.split(/\s+/).length * 330);

function createHelpers(page) {
  let shownCaption;

  const pause = (milliseconds) => page.waitForTimeout(milliseconds);

  async function clearCaption() {
    await shownCaption?.dispose();
    shownCaption = undefined;
  }

  async function caption(text) {
    await clearCaption();
    shownCaption = await page.screencast.showOverlay(`<div style='${CAPTION_STYLE}'>${escapeHtml(text)}</div>`);
    await pause(readingTime(text));
  }

  async function title(text, subtitle = '') {
    await clearCaption();
    const card = await page.screencast.showOverlay(
      `<div style='${TITLE_STYLE}'><div style="font-size: 52px; font-weight: 700">${escapeHtml(text)}</div>
      <div style="font-size: 26px; opacity: .85">${escapeHtml(subtitle)}</div></div>`,
    );
    await pause(readingTime(`${text} ${subtitle}`));
    await card.dispose();
  }

  async function scrollTo(locator) {
    await clearCaption();
    await locator.evaluate(async (element) => {
      const nextFrame = () => new Promise(requestAnimationFrame);
      const { top, height } = element.getBoundingClientRect();
      const start = window.scrollY;
      const lowest = document.documentElement.scrollHeight - window.innerHeight;
      const middle = start + top - Math.max(0, (window.innerHeight - height) / 2);
      const distance = Math.min(Math.max(0, middle), lowest) - start;
      const duration = Math.min(1600, 500 + Math.abs(distance) * 0.8);
      const startTime = performance.now();
      for (let progress = 0; progress < 1; ) {
        progress = Math.min(1, (performance.now() - startTime) / duration);
        const eased = (1 - Math.cos(Math.PI * progress)) / 2;
        window.scrollTo({ top: start + distance * eased, behavior: 'instant' });
        await nextFrame();
      }
    });
    await pause(400);
  }

  return { page, title, caption, clearCaption, scrollTo, pause };
}

function reportPageProblems(page) {
  page.on('pageerror', (error) => console.warn(`Page error on ${page.url()}: ${error.message}`));
  page.on('response', (response) => {
    if (response.status() >= 400) console.warn(`HTTP ${response.status()}: ${response.url()}`);
  });
}

async function record() {
  const launchOptions = existsSync('/recorder/browser.json')
    ? JSON.parse(readFileSync('/recorder/browser.json', 'utf8')).browser.launchOptions
    : {};
  const browser = await chromium.launch({ channel: 'chromium', ...launchOptions });
  const page = await browser.newPage({ viewport });
  page.setDefaultTimeout(10_000);
  reportPageProblems(page);
  try {
    await demo.prepare({ page });
    await page.screencast.start({ path: files.recording, size: viewport, quality: 100 });
    await page.screencast.showActions({ duration: 700, style: { title: 'display: none', point: CLICK_STYLE } });
    await demo.run(createHelpers(page));
    await page.screencast.stop();
  } catch (error) {
    await page.screenshot({ path: files.failure });
    throw error;
  } finally {
    await browser.close();
  }
}

const ffmpeg = (...options) => execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', ...options], { stdio: 'inherit' });

function readDuration(file) {
  const options = ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file];
  return Number(execFileSync('ffprobe', options, { encoding: 'utf8' }));
}

function saveVideo() {
  const h264 = ['-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p'];
  const evenSize = 'pad=ceil(iw/2)*2:ceil(ih/2)*2';
  ffmpeg(files.recording, '-vf', evenSize, ...h264, '-movflags', '+faststart', files.video);
}

function saveGif() {
  const palette = 'split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5';
  ffmpeg(files.video, '-vf', `fps=10,scale='min(960,iw)':-1:flags=lanczos,${palette}`, files.gif);
}

function saveContactSheet(duration) {
  const interval = Math.max(0.5, duration / CONTACT_SHEET_FRAMES);
  const rows = Math.ceil(Math.min(CONTACT_SHEET_FRAMES, duration / interval) / CONTACT_SHEET_COLUMNS);
  const time = "drawtext=text='%{pts\\:hms}':x=4:y=4:fontsize=14:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=4";
  const filters = [
    `fps=1/${interval}`,
    'scale=480:480:force_original_aspect_ratio=decrease',
    time,
    `tile=${CONTACT_SHEET_COLUMNS}x${rows}:padding=6`,
  ];
  ffmpeg(files.video, '-vf', filters.join(','), '-frames:v', '1', files.contactSheet);
}

for (const file of Object.values(files)) rmSync(file, { force: true });
await record();
saveVideo();
const duration = readDuration(files.video);
saveContactSheet(duration);
if (gifOption) saveGif();
console.log(`${name}: ${duration.toFixed(1)} seconds, ${viewport.width}x${viewport.height}`);
