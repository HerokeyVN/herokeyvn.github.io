import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';

const URL = process.env.PREVIEW_URL || 'http://localhost:3000';
await mkdir('recordings', { recursive: true });
await mkdir('screenshots', { recursive: true });

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=gl'],
});

const report = {
  url: URL,
  errors: [],
  domTransforms: [],
  particleAudit: [],
  hudChecks: {},
  performance: {},
  mobile: {},
  accessibility: {},
};

// 1) Measure full DOM + Three.js particle telemetry & capture 0/25/50/75/100% full-page handoff screenshots
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => report.errors.push(`handoff-audit: ${e.message}`));
  await page.goto(URL);
  await page.waitForFunction(() => document.querySelector('main')?.dataset.webgl === 'ready');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'screenshots/after-1440-hero.png' });

  const stops = await page.evaluate(() => window.cinematicAudit.milestones());
  report.stops = stops;

  // Performance trace (FPS / frame timing / long tasks / renderer)
  report.performance = await page.evaluate(async () => {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    const frames = [];
    const longTasks = [];
    const obs = new PerformanceObserver((list) => {
      for (const e of list.getEntries()) longTasks.push(Math.round(e.duration * 10) / 10);
    });
    obs.observe({ type: 'longtask', buffered: true });
    const start = performance.now();
    let prev = start;
    await new Promise((resolve) => {
      function tick(now) {
        frames.push(now - prev);
        prev = now;
        const elapsed = now - start;
        if (elapsed < 1600) {
          window.cinematicAudit.seek(2, (elapsed / 1600) % 1);
          requestAnimationFrame(tick);
        } else {
          resolve();
        }
      }
      requestAnimationFrame(tick);
    });
    obs.disconnect();
    const sorted = [...frames].sort((a, b) => a - b);
    const avgMs = frames.reduce((a, b) => a + b, 0) / frames.length;
    return {
      gpuRenderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown',
      frames: frames.length,
      avgFrameMs: Math.round(avgMs * 100) / 100,
      approxFps: Math.round((1000 / avgMs) * 10) / 10,
      p95FrameMs: Math.round(sorted[Math.floor(sorted.length * 0.95)] * 100) / 100,
      longTasks,
    };
  });

  // Reset to top and capture 0/25/50/75/100% full-viewport handoffs for all 8 transitions
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(300);

  for (let i = 0; i < 8; i++) {
    const start = stops[i];
    const end = stops[i + 1];
    const row = { pair: i + 1, steps: [] };
    for (const frac of [0, 0.25, 0.5, 0.75, 1]) {
      const y = start + (end - start) * frac;
      await page.evaluate((scrollPos) => scrollTo({ top: scrollPos, behavior: 'instant' }), y);
      await page.waitForTimeout(160);
      await page.screenshot({ path: `screenshots/handoff-${i + 1}-${Math.round(frac * 100)}.png` });
      const snap = await page.evaluate((idx) => {
        const ch = document.querySelectorAll('[data-chapter]')[idx];
        const nextCh = document.querySelectorAll('[data-chapter]')[idx + 1];
        const hOut = ch?.querySelector('h1, h2');
        const hIn = nextCh?.querySelector('h1, h2');
        const outStyle = hOut ? getComputedStyle(hOut) : null;
        const inStyle = hIn ? getComputedStyle(hIn) : null;
        const st = window.cinematicAudit.state();
        return {
          chapter: document.querySelector('main')?.dataset.chapter,
          progress: document.querySelector('main')?.dataset.chapterProgress,
          barText: document.querySelector('.chapter-bar-label')?.textContent,
          hudText: document.querySelector('[data-hud-label]')?.textContent,
          outHeading: outStyle ? { t: outStyle.transform, o: outStyle.opacity, c: outStyle.clipPath } : null,
          inHeading: inStyle ? { t: inStyle.transform, o: inStyle.opacity, c: inStyle.clipPath } : null,
          stage: { mode: st.mode, pair: st.pair, next: st.next, p: st.progress, samples: st.samples },
        };
      }, i);
      row.steps.push({ frac, ...snap });
    }
    report.domTransforms.push(row);
  }

  // Particle displacement + reverse equality + canvas hash proof for all 9 transitions (including 09->01)
  for (let i = 0; i < 9; i++) {
    const pts = [];
    for (const p of [0, 0.25, 0.5, 0.75, 1, 0.75, 0.5, 0.25, 0]) {
      const res = await page.evaluate(({ i, p }) => {
        window.cinematicAudit.seek(i, p);
        return {
          state: window.cinematicAudit.state(),
          png: document.querySelector('.particle-stage canvas').toDataURL(),
        };
      }, { i, p });
      const hash = createHash('sha256').update(res.png).digest('hex');
      if (pts.length < 5) {
        await writeFile(`screenshots/particle-pair-${i + 1}-${Math.round(p * 100)}.png`, Buffer.from(res.png.split(',')[1], 'base64'));
      }
      pts.push({ p, hash, samples: res.state.samples, count: res.state.count, opacity: res.state.opacity });
    }
    report.particleAudit.push({
      pair: i + 1,
      reverseExact: pts[0].hash === pts[8].hash && pts[2].hash === pts[6].hash,
      spatialMoved: JSON.stringify(pts[0].samples) !== JSON.stringify(pts[2].samples) && JSON.stringify(pts[2].samples) !== JSON.stringify(pts[4].samples),
      samples0: pts[0].samples,
      samples50: pts[2].samples,
      samples100: pts[4].samples,
    });
  }

  // Accessibility scan at rest
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(200);
  const axe = await new AxeBuilder({ page }).analyze();
  report.accessibility = { violations: axe.violations.map((v) => ({ id: v.id, impact: v.impact, count: v.nodes.length })) };

  await ctx.close();
}

// 2) Record slow desktop walkthrough (01 -> 09 + Outro->Hero replay) at 1440x900
{
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: 'recordings', size: { width: 1440, height: 900 } },
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => report.errors.push(`slow-walkthrough: ${e.message}`));
  await page.goto(URL);
  await page.waitForFunction(() => document.querySelector('main')?.dataset.webgl === 'ready');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1000);
  const stops = await page.evaluate(() => window.cinematicAudit.milestones());
  // Smooth continuous wheel scroll through all 8 transitions with short reading holds
  for (let i = 0; i < 8; i++) {
    const start = await page.evaluate(() => scrollY);
    const end = stops[i + 1];
    const steps = 22;
    for (let s = 1; s <= steps; s++) {
      const target = start + ((end - start) * s) / steps;
      const cur = await page.evaluate(() => scrollY);
      await page.mouse.wheel(0, target - cur);
      await page.waitForTimeout(55);
    }
    await page.waitForTimeout(450);
  }
  await page.waitForTimeout(700);
  // Trigger Outro -> Hero replay
  await page.locator('[data-replay]').click();
  await page.waitForTimeout(1900);
  const v = page.video();
  await ctx.close();
  await v.saveAs('recordings/desktop-1440x900-slow-walkthrough.webm');
  await v.delete();
}

// 3) Record reverse walkthrough + rapid chapter jumps (Home -> Tools, Tools -> FIDT)
{
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: 'recordings', size: { width: 1440, height: 900 } },
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => report.errors.push(`reverse-seek: ${e.message}`));
  await page.goto(URL);
  await page.waitForFunction(() => document.querySelector('main')?.dataset.webgl === 'ready');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  const stops = await page.evaluate(() => window.cinematicAudit.milestones());

  // Rapid jump: Home -> Tools (chapter 7) via chapter-bar tick
  await page.locator('.chapter-bar .chapter-tick').nth(7).click();
  await page.waitForTimeout(1000);
  const atTools = await page.evaluate(() => document.querySelector('main')?.dataset.chapter);

  // Rapid jump: Tools -> FIDT (chapter 1) via bottom HUD tick
  await page.locator('.chapter-hud .hud-tick').nth(1).click();
  await page.waitForTimeout(1000);
  const atFidt = await page.evaluate(() => document.querySelector('main')?.dataset.chapter);

  // Scroll forward FIDT -> SkySheet then reverse SkySheet -> FIDT -> Hero
  for (const [from, to] of [[stops[1], stops[2]], [stops[2], stops[1]], [stops[1], 0]]) {
    const steps = 16;
    for (let s = 1; s <= steps; s++) {
      const target = from + ((to - from) * s) / steps;
      const cur = await page.evaluate(() => scrollY);
      await page.mouse.wheel(0, target - cur);
      await page.waitForTimeout(50);
    }
    await page.waitForTimeout(300);
  }

  // Jump to Outro, then reverse Tools <- Outro -> Bots
  await page.locator('.chapter-bar .chapter-tick').nth(8).click();
  await page.waitForTimeout(1000);
  for (const [from, to] of [[stops[8], stops[7]], [stops[7], stops[6]]]) {
    const steps = 14;
    for (let s = 1; s <= steps; s++) {
      const target = from + ((to - from) * s) / steps;
      const cur = await page.evaluate(() => scrollY);
      await page.mouse.wheel(0, target - cur);
      await page.waitForTimeout(50);
    }
    await page.waitForTimeout(250);
  }
  report.hudChecks = { atTools, atFidt };
  const v = page.video();
  await ctx.close();
  await v.saveAs('recordings/desktop-1440x900-reverse-and-seek.webm');
  await v.delete();
}

// 4) Record HUD, interactive widgets, and case-study route transition proof
{
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: 'recordings', size: { width: 1440, height: 900 } },
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => report.errors.push(`hud-cases: ${e.message}`));
  await page.goto(URL);
  await page.waitForFunction(() => document.querySelector('main')?.dataset.webgl === 'ready');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);

  // Hover nav + InspectorLink + click Explore the work
  await page.locator('nav a').first().hover();
  await page.waitForTimeout(250);
  await page.locator('.chapter-explore').click();
  await page.waitForTimeout(950);

  // Open Sky Sheet Store case study -> Next project -> Escape back
  await page.locator('#work [data-case-link="sky-sheet-store"]').click();
  await page.waitForSelector('[data-case-heading]');
  await page.waitForTimeout(950);
  await page.locator('.next-case').click();
  await page.waitForSelector('main[data-page="fb-messenger-e2ee"]');
  await page.waitForTimeout(950);
  await page.keyboard.press('Escape');
  await page.waitForSelector('main[data-page="home"]');
  await page.waitForTimeout(950);

  // Exercise Piano & SkyCheckScam widgets & Copy Email
  await page.locator('.chapter-hud .hud-tick').nth(4).click();
  await page.waitForTimeout(950);
  await page.locator('.piano-widget').getByRole('button', { name: 'Play sample' }).click();
  await page.waitForTimeout(650);
  await page.locator('.piano-widget').getByRole('button', { name: 'Pause' }).click();
  await page.locator('.chapter-hud .hud-tick').nth(5).click();
  await page.waitForTimeout(950);
  const box = await page.locator('.compare-board').boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.78, box.y + box.height * 0.5, { steps: 10 });
    await page.mouse.up();
  }
  await page.waitForTimeout(350);
  await page.locator('.chapter-hud .hud-tick').nth(8).click();
  await page.waitForTimeout(950);
  await page.getByRole('button', { name: 'Copy email', exact: true }).click();
  await page.waitForTimeout(500);

  const v = page.video();
  await ctx.close();
  await v.saveAs('recordings/desktop-1440x900-hud-and-cases.webm');
  await v.delete();
}

// 5) Mobile 390x844 walkthrough + reduced-motion verification
{
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    recordVideo: { dir: 'recordings', size: { width: 390, height: 844 } },
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => report.errors.push(`mobile: ${e.message}`));
  await page.goto(URL);
  await page.waitForFunction(() => document.querySelector('main')?.dataset.motion === 'ready');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'screenshots/mobile-390-hero.png' });

  for (const id of ['work', 'experience', 'sky-sheet-store', 'fb-messenger-e2ee', 'sky-auto-piano', 'skycheckscam', 'messaging', 'tools', 'contact']) {
    await page.locator('#' + id).scrollIntoViewIfNeeded();
    await page.waitForTimeout(220);
  }
  await page.screenshot({ path: 'screenshots/mobile-390-contact.png' });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(URL + '/#sky-auto-piano');
  await page.waitForTimeout(300);
  const reducedState = await page.evaluate(() => ({
    webgl: document.querySelector('main')?.dataset.webgl,
    h2Opacity: getComputedStyle(document.querySelector('#sky-auto-piano h2')).opacity,
    h2Clip: getComputedStyle(document.querySelector('#sky-auto-piano h2')).clipPath,
  }));

  report.mobile = { overflow, reducedState };
  const v = page.video();
  await ctx.close();
  await v.saveAs('recordings/mobile-390x844-walkthrough.webm');
  await v.delete();
}

await writeFile('screenshots/motion-rescue-report.json', JSON.stringify(report, null, 2));
await browser.close();
console.log(JSON.stringify({
  errors: report.errors,
  performance: report.performance,
  hudChecks: report.hudChecks,
  mobile: report.mobile,
  accessibility: report.accessibility,
  allParticlesReverseExact: report.particleAudit.every((p) => p.reverseExact),
  allParticlesSpatialMoved: report.particleAudit.every((p) => p.spatialMoved),
}, null, 2));
