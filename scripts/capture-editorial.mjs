import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const dest = "design-explorations/screenshots/editorial";
await mkdir(dest, { recursive: true });
const browser = await chromium.launch();
const evidence = [];
for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [768, 1024],
  [320, 700],
]) {
  const page = await browser.newPage({
    viewport: { width, height },
    reducedMotion: "reduce",
  });
  await page.goto("http://127.0.0.1:4322/");
  await page.waitForFunction(() => document.querySelector(".thread-ready"));
  await page.screenshot({ path: `${dest}/${width}-full.png`, fullPage: true });
  await page.screenshot({ path: `${dest}/${width}-hero.png` });
  for (const id of ["work", "experience", "contact"]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${dest}/${width}-${id}.png` });
  }
  evidence.push(
    await page.evaluate(() => ({
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      stops: JSON.parse(
        document.querySelector("[data-narrative-thread]").dataset.threadStops,
      ),
    })),
  );
  await page.close();
}
await writeFile(`${dest}/layout.json`, JSON.stringify(evidence, null, 2));
for (const [width, height] of [
  [1920, 927],
  [1440, 900],
  [1280, 720],
  [1180, 760],
  [1024, 768],
  [768, 1024],
  [701, 800],
  [700, 800],
  [601, 800],
  [600, 800],
  [576, 800],
  [430, 820],
  [390, 844],
  [360, 800],
  [320, 700],
]) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto("http://127.0.0.1:4322/");
  await page.waitForSelector(".thread-ready");
  await page.screenshot({ path: `${dest}/${width}-normal-hero.png` });
  await page.close();
}
await mkdir("design-explorations/recordings/editorial", { recursive: true });
const motion = [];
for (const [width, height] of [
  [1920, 927],
  [390, 844],
]) {
  const context = await browser.newContext({
    viewport: { width, height },
    recordVideo: {
      dir: "design-explorations/recordings/editorial",
      size: { width, height },
    },
  });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4322/");
  await page.waitForSelector(".thread-ready");
  const stops = await page
    .locator("[data-narrative-thread]")
    .evaluate((n) => JSON.parse(n.dataset.threadStops));
  const states = [];
  for (let i = 1; i < stops.length; i += 2) {
    for (const p of [0.1, 0.5, 0.95, 1]) {
      const y = Math.ceil(
        stops[i - 1].scroll + (stops[i].scroll - stops[i - 1].scroll) * p,
      );
      await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
      await page.waitForTimeout(100);
      const file = `${width}-${stops[i].name}-${p}.png`;
      await page.screenshot({ path: `${dest}/${file}` });
      states.push({
        file,
        y,
        distance: await page
          .locator("[data-thread-path]")
          .evaluate((n) => Number(n.dataset.drawnDistance)),
      });
    }
  }
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = "auto";
    const end = document.documentElement.scrollHeight - innerHeight;
    async function travel(from, to) {
      const start = performance.now();
      await new Promise((resolve) => {
        const tick = (now) => {
          const p = Math.min(1, (now - start) / 9000);
          scrollTo(0, from + (to - from) * p);
          if (p < 1) requestAnimationFrame(tick);
          else resolve();
        };
        requestAnimationFrame(tick);
      });
    }
    await travel(0, end);
    await travel(end, 0);
  });
  const video = page.video();
  await context.close();
  await video.saveAs(
    `design-explorations/recordings/editorial/${width}x${height}-forward-reverse.webm`,
  );
  await video.delete();
  motion.push({ width, height, stops, states });
}
await writeFile(`${dest}/motion.json`, JSON.stringify(motion, null, 2));
await browser.close();
