import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
const dir = path.dirname(fileURLToPath(import.meta.url));
const base =
  "http://127.0.0.1:4330/design-explorations/2026-12-10-concepts-v2/";
await mkdir(path.join(dir, "renders"), { recursive: true });
const browser = await chromium.launch();
const findings = [];
for (const [id, file] of [
  ["a", "a-open-worlds.html"],
  ["b", "b-engine-room.html"],
  ["c", "c-independent-practice.html"],
]) {
  for (const [device, width, height] of [
    ["desktop", 1440, 900],
    ["mobile", 390, 844],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto(base + file);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: path.join(dir, `renders/${id}-${device}.png`),
      fullPage: true,
    });
    await page.screenshot({
      path: path.join(dir, `renders/${id}-${device}-first-view.png`),
    });
    findings.push({
      id,
      device,
      ...(await page.evaluate(() => ({
        width: innerWidth,
        height: document.documentElement.scrollHeight,
        overflow: document.documentElement.scrollWidth > innerWidth,
        images: [...document.images].every(
          (n) => n.complete && n.naturalWidth > 0,
        ),
        anchors: [...document.querySelectorAll('a[href^="#"]')].every((n) => {
          const t = document.getElementById(n.getAttribute("href").slice(1));
          return !!t && !!t.getClientRects().length;
        }),
        work: !!document.getElementById("work"),
      }))),
      errors,
    });
    await page.close();
  }
}
await writeFile(
  path.join(dir, "renders/verification.json"),
  JSON.stringify(findings, null, 2),
);
const page = await browser.newPage({
  viewport: { width: 1800, height: 400 },
  deviceScaleFactor: 1,
});
await page.setContent(
  `<style>body{background:#e8e8df;color:#263227;font:15px Arial;margin:0;padding:24px}main{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}h2{font-size:25px;margin:0 0 14px;font-weight:400}.frames{display:grid;grid-template-columns:3.5fr 1fr;gap:9px;align-items:start}img{width:100%;display:block;border:1px solid #cdd2c4}</style><main>${[
    ["a", "A / Open Worlds"],
    ["b", "B / The Engine Room"],
    ["c", "C / Independent Practice"],
  ]
    .map(
      ([id, title]) =>
        `<section><h2>${title}</h2><div class="frames"><img src="${base}renders/${id}-desktop.png"><img src="${base}renders/${id}-mobile.png"></div></section>`,
    )
    .join("")}</main>`,
);
await page.waitForFunction(() =>
  [...document.images].every((n) => n.complete && n.naturalWidth > 0),
);
await page.screenshot({
  path: path.join(dir, "renders/comparison.png"),
  fullPage: true,
});
await browser.close();
console.log(JSON.stringify(findings, null, 2));
