import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const base='http://127.0.0.1:4330/design-explorations/2026-12-10-halftone/';
await mkdir(path.join(dir,'renders'),{recursive:true});
const browser=await chromium.launch();const results=[];
for(const [id,file] of [['a','a-lamina.html'],['b','b-crossfield.html']]){
for(const [device,width,height] of [['desktop',1440,900],['mobile',390,844]]){
const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
await page.goto(base+file);await page.evaluate(()=>document.fonts.ready);
const end=await page.locator('[data-frame-end]').evaluate(n=>Math.ceil(n.getBoundingClientRect().bottom+scrollY));
await page.setViewportSize({width,height:end});await page.screenshot({path:path.join(dir,`renders/${id}-${device}.png`)});await page.setViewportSize({width,height});
await page.screenshot({path:path.join(dir,`renders/${id}-${device}-first-view.png`)});
results.push({id,device,width,frameHeight:end,errors,...await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,images:[...document.images].every(i=>i.complete&&i.naturalWidth>0),anchors:[...document.querySelectorAll('a[href^="#"]')].every(a=>!!document.querySelector(a.getAttribute('href'))?.getClientRects().length),workTop:document.getElementById('work').getBoundingClientRect().top,projectInHero:!!document.querySelector('.hero .project-preview,.hero img[src*="sky-sheet"]'),cta:document.querySelector('.cta').getBoundingClientRect().bottom,art:document.querySelector('.art').getBoundingClientRect().toJSON()}))});
await page.close();}}
await writeFile(path.join(dir,'renders/verification.json'),JSON.stringify(results,null,2));
for(const [id,file] of [['a','a-lamina.html'],['b','b-crossfield.html']]){
const p=await browser.newPage({viewport:{width:1100,height:900}});await p.goto(base+file);const art=await p.locator('.art img');await art.screenshot({path:path.join(dir,`art/${id}-detail.png`)});await p.close();}
await browser.close();console.log(JSON.stringify(results,null,2));
