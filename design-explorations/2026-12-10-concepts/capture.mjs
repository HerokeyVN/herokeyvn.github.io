import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const base = "http://127.0.0.1:4330/design-explorations/2026-12-10-concepts/";
await mkdir(path.join(dir, "renders"), { recursive: true });
const browser = await chromium.launch();
const evidence = [];
for (const [id, file] of [
  ["01", "01-product-focus.html"],
  ["02", "02-engineering-index.html"],
  ["03", "03-resonance.html"],
]) {
  for (const [name, width, height] of [
    ["desktop", 1440, 1000],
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
      path: path.join(dir, `renders/${id}-${name}.png`),
      fullPage: true,
    });
    const check = await page.evaluate(() => ({
      width: innerWidth,
      height: document.documentElement.scrollHeight,
      overflow: document.documentElement.scrollWidth > innerWidth,
      images: [...document.images].every(
        (i) => i.complete && i.naturalWidth > 0,
      ),
      fontReady: document.fonts.status === "loaded",
      hero: document.querySelector("h1").innerText,
      work: !!document.querySelector("#work"),
        anchorsValid:[...document.querySelectorAll('a[href^="#"]')].every(a=>document.getElementById(a.getAttribute('href').slice(1))),
    }));
    evidence.push({ id, name, ...check, errors });
    await page.close();
  }
}
await writeFile(
  path.join(dir, "renders/verification.json"),
  JSON.stringify(evidence, null, 2),
);
// One comparison surface with the same six images, without touching Astro.
const page = await browser.newPage({
  viewport: { width: 1800, height: 1200 },
  deviceScaleFactor: 1,
});
await page.goto(base + "index.html");
await page.evaluate(() => document.fonts.ready);
await page.screenshot({
  path: path.join(dir, "renders/review-page.png"),
  fullPage: true,
});
await page.setViewportSize({width:1800,height:400});
await page.setContent(
  `<style>body{margin:0;padding:24px;background:#e5e4dd;font:15px Arial;color:#252a24}main{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}section{min-width:0}h2{font-size:27px;margin:4px 0 12px}p{font-size:13px;line-height:1.6;margin:5px 0 16px}.views{display:grid;grid-template-columns:3.6fr 1fr;gap:10px;align-items:start}img{display:block;width:100%;border:1px solid #cccec3}</style><main>${[
    ["01", "Product Focus", "Sản phẩm thật làm trọng tâm."],
    ["02", "Engineering Index", "Danh mục rõ, kinh nghiệm đọc nhanh."],
    ["03", "Resonance", "Gallery và nhịp điệu từ âm nhạc."],
  ]
    .map(
      ([id, title, desc]) =>
        `<section><h2>${id} / ${title}</h2><p>${desc}</p><div class="views"><img src="${base}renders/${id}-desktop.png"><img src="${base}renders/${id}-mobile.png"></div></section>`,
    )
    .join("")}</main>`,
);
await page.waitForFunction(() =>
  [...document.images].every((i) => i.complete && i.naturalWidth > 0),
);
await page.screenshot({
  path: path.join(dir, "renders/comparison.png"),
  fullPage: true,
});
await browser.close();
console.log(JSON.stringify(evidence, null, 2));
