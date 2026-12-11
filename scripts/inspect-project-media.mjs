import { chromium } from '@playwright/test';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
try {
  await page.goto('https://skysheet.store/sheets', { waitUntil: 'networkidle', timeout: 45000 });
  console.log('TITLE', await page.title());
  console.log('IMAGES', await page.locator('img').evaluateAll(nodes => nodes.slice(0, 8).map(n => ({ src: n.src, alt: n.alt }))));
  await page.screenshot({ path: 'public/media/sky-sheet-store.jpg', type: 'jpeg', quality: 88 });
} catch (error) {
  console.log(String(error));
}
await browser.close();
