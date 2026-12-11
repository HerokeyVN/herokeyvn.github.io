import { chromium } from '@playwright/test';

// Capture the actual MIT-licensed renderer, pinned to the reviewed source.
// Electron/Node scripts are NOT executed. Only the original HTML/CSS loads;
// a sample sheet is populated using the renderer's grid DOM contract.
const revision = 'af73abce4244af583c3dd16b31d8cb83b1d6cf40';
const base = `https://raw.githubusercontent.com/HerokeyVN/Sky-Auto-Piano/${revision}/`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 800 }, deviceScaleFactor: 1 });
await page.route('https://piano.local/**', async route => {
  const path = new URL(route.request().url()).pathname.slice(1);
  if (path.endsWith('.js')) return route.abort();
  const response = await fetch(base + path);
  await route.fulfill({ body: await response.text(), contentType: path.endsWith('.css') ? 'text/css' : 'text/html' });
});
await page.goto('https://piano.local/src/renderer/views/editor.html');
await page.evaluate(() => {
  document.body.classList.add('dark-mode');
  document.querySelector('[data-field="name"] .field-value').textContent = 'Sample melody';
  const grid = document.querySelector('.grid-boxes');
  const keys = ['y','u','i','o','p','h','j','k','l',';','n','m',',','.','/'];
  for (let i = 0; i < 12; i++) {
    const col = document.createElement('div'); col.className = 'grid-column';
    const box = document.createElement('div'); box.className = 'grid-box';
    for (let j = 0; j < 15; j++) {
      const dot = document.createElement('div');
      dot.dataset.key = j === (i * 2) % 15 ? keys[j] : '';
      box.append(dot);
    }
    const time = document.createElement('div'); time.className = 'timestamp'; time.textContent = `${(i * .5).toFixed(2)}s`;
    col.append(box, time); grid.append(col);
  }
});
await page.waitForTimeout(500);
await page.screenshot({ path: 'public/media/sky-auto-piano.jpg', type: 'jpeg', quality: 90 });
await browser.close();
