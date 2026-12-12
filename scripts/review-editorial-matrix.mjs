import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const widths=[1920,1440,1280,1180,1024,768,701,700,601,600,576,430,390,360,320];
const dir='design-explorations/screenshots/editorial';
const tiles=await Promise.all(widths.map(async width=>({width,data:(await readFile(`${dir}/${width}-normal-hero.png`)).toString('base64')})));
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1600,height:1500},deviceScaleFactor:1});
await page.setContent(`<style>body{margin:20px;background:#deded7;font:13px Arial}main{display:grid;grid-template-columns:repeat(5,1fr);gap:16px}article{background:white;padding:10px}img{width:100%;height:440px;object-fit:contain;object-position:top;display:block}p{margin:0 0 10px}</style><main>${tiles.map(t=>`<article><p>${t.width}px / normal motion</p><img src="data:image/png;base64,${t.data}"></article>`).join('')}</main>`);
await page.screenshot({path:`${dir}/viewport-matrix.png`,fullPage:true});
await browser.close();
