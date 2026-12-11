import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const base='http://127.0.0.1:4330/design-explorations/2026-12-10-north-study/';
await mkdir(path.join(dir,'renders'),{recursive:true});
const browser=await chromium.launch();const checks=[];
for(const [id,file] of [['a','a-magazine.html'],['b','b-dossier.html']]){
 for(const [device,width,height] of [['desktop',1440,900],['mobile',390,844]]){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+file);await page.evaluate(()=>document.fonts.ready);
 const end=await page.locator('[data-frame-end]').evaluate(n=>Math.ceil(n.getBoundingClientRect().bottom+scrollY));
 await page.setViewportSize({width,height:end});
 await page.screenshot({path:path.join(dir,`renders/${id}-${device}.png`)});
 await page.setViewportSize({width,height});
 await page.screenshot({path:path.join(dir,`renders/${id}-${device}-first-view.png`)});
 checks.push({id,device,width,frameHeight:end,errors,...await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,images:[...document.images].every(i=>i.complete&&i.naturalWidth>0),anchors:[...document.querySelectorAll('a[href^="#"]')].every(a=>!!document.querySelector(a.getAttribute('href'))?.getClientRects().length),font:document.fonts.check('500 40px Space'),workTop:document.getElementById('work').getBoundingClientRect().top}))});
 await page.close();}}
await writeFile(path.join(dir,'renders/verification.json'),JSON.stringify(checks,null,2));
await browser.close();console.log(JSON.stringify(checks,null,2));
