// Motion Rescue V2 acceptance recording: real Chrome, GPU ANGLE/OpenGL.
// Usage: PREVIEW_URL=http://127.0.0.1:4326 node scripts/record-motion-v2.mjs
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const URL = process.env.PREVIEW_URL || 'http://127.0.0.1:4326';
const OUT = 'design-reviews/cinematic-v7/motion-rescue-v2';
await mkdir(`${OUT}/recordings`, { recursive: true });
await mkdir(`${OUT}/screenshots`, { recursive: true });

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=gl'],
});
const report = { url: URL, errors: [], videos: [], screenshots: [] };

async function ready(page) {
  page.on('pageerror', e => report.errors.push(e.message));
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelector('main')?.dataset.webgl === 'ready', null, { timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
}

async function smoothScroll(page, from, to, seconds) {
  await page.evaluate(async ({ from, to, seconds }) => {
    const start = performance.now();
    await new Promise(resolve => {
      function tick(now) {
        const p = Math.min(1, (now - start) / (seconds * 1000));
        window.scrollTo(0, from + (to - from) * p);
        if (p < 1) requestAnimationFrame(tick);
        else resolve();
      }
      requestAnimationFrame(tick);
    });
  }, { from, to, seconds });
}

async function record(name, contextOpts, run) {
  const ctx = await browser.newContext({ ...contextOpts, recordVideo: { dir: `${OUT}/recordings`, size: contextOpts.viewport } });
  const page = await ctx.newPage();
  await run(page);
  const video = page.video();
  await ctx.close();
  const path = `${OUT}/recordings/${name}.webm`;
  await video.saveAs(path);
  report.videos.push(path);
  console.log('video', path);
}

// Telemetry + screenshots (no video)
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await ready(page);
  await page.waitForTimeout(2600); // preloader + opening reveal
  const stops = await page.evaluate(() => window.cinematicAudit.milestones());
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  report.stops = stops.map(Math.round);
  report.scrollHeight = height;
  report.audit = [];
  for (let i = 0; i < 8; i++) {
    const a = await page.evaluate(i => { window.cinematicAudit.seek(i, 0); return window.cinematicAudit.state(); }, i);
    const b = await page.evaluate(i => { window.cinematicAudit.seek(i, 0.5); return window.cinematicAudit.state(); }, i);
    const c = await page.evaluate(i => { window.cinematicAudit.seek(i, 1); return window.cinematicAudit.state(); }, i);
    report.audit.push({
      pair: `${i + 1}-${i + 2}`, count: a.count, pitch: a.pitch, rim: a.rim, opacity: a.opacity,
      samplesMove: JSON.stringify(a.samples) !== JSON.stringify(b.samples)
        && JSON.stringify(b.samples) !== JSON.stringify(c.samples),
    });
  }
  const span = i => (stops[i + 1] ?? height) - stops[i];
  // Audit seeks do not move scrollY; reload so screenshots start from a true
// scroll-synced hero instead of the last seek state.
await page.goto(URL);
await page.waitForFunction(() => document.querySelector('main')?.dataset.webgl === 'ready');
await page.waitForTimeout(2300);
const shot = async (name, y) => {
    await page.evaluate(y => window.scrollTo(0, y), y);
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${OUT}/screenshots/${name}.png` });
    report.screenshots.push(name);
  };
  await shot('chapter-01-hero', 0, 0);
  await shot('chapter-01-work-beat', span(0) * 0.46);
  for (let i = 1; i < 9; i++) await shot(`chapter-0${i + 1}-settled`, stops[i] + span(i) * 0.46);
  for (let i = 0; i < 8; i++) {
    await shot(`handoff-${i + 1}-to-${i + 2}-mid`, stops[i] + span(i) * 0.78);
  }
  report.hud = await page.evaluate(() => ({
    label: document.querySelector('[data-hud-label]')?.textContent,
    chapter: document.querySelector('main')?.dataset.chapter,
    mode: document.querySelector('main')?.dataset.motionMode,
  }));
  await ctx.close();
}

// Desktop slow walkthrough Hero -> Outro
await record('desktop-1440x900-slow-walkthrough', { viewport: { width: 1440, height: 900 } }, async page => {
  await ready(page);
  await page.waitForTimeout(2800);
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  await smoothScroll(page, 0, max, 58);
  await page.waitForTimeout(1600);
});

// Desktop reverse Outro -> Hero
await record('desktop-1440x900-reverse', { viewport: { width: 1440, height: 900 } }, async page => {
  await ready(page);
  await page.waitForTimeout(1200);
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  await page.evaluate(y => window.scrollTo(0, y), max);
  await page.waitForTimeout(1200);
  await smoothScroll(page, max, 0, 30);
  await page.waitForTimeout(1200);
});

// Desktop fast chapter jumps via HUD
await record('desktop-1440x900-chapter-jumps', { viewport: { width: 1440, height: 900 } }, async page => {
  await ready(page);
  await page.waitForTimeout(1600);
  for (const name of ['Jump to Contact', 'Jump to Sky Sheet Store', 'Jump to Messaging', 'Jump to Sky Auto Piano', 'Jump to Introduction']) {
    await page.getByRole('button', { name }).click();
    await page.waitForTimeout(2400);
  }
});

// Mobile walkthrough
await record('mobile-390x844-walkthrough', {
  viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
}, async page => {
  await ready(page);
  await page.waitForTimeout(2400);
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  await smoothScroll(page, 0, max, 42);
  await page.waitForTimeout(1400);
});

await browser.close();
await writeFile(`${OUT}/record-report.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
