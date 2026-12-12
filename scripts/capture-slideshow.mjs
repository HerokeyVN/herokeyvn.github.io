import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const shots='design-explorations/screenshots/slideshow',videos='design-explorations/recordings/slideshow';
await mkdir(shots,{recursive:true});await mkdir(videos,{recursive:true});const browser=await chromium.launch();const evidence=[];
for(const[name,width,height]of[['desktop',1440,900],['wide',1920,927]]){
 const context=await browser.newContext({viewport:{width,height},recordVideo:{dir:videos,size:{width,height}}});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4331/');await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1150);
 const deck=page.locator('[data-slide-deck]');const bounds=await deck.evaluate(n=>({start:Number(n.dataset.slideStart),end:Number(n.dataset.slideEnd)}));const rows=[];
 const seek=async(time)=>{const y=Math.ceil(bounds.start+time/7*(bounds.end-bounds.start));await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(160);return y;};
 await page.screenshot({path:`${shots}/${name}-hero.png`});
 for(const[i,start]of [.85,2.9,4.95].entries()){
  for(const fraction of [0,.25,.5,.75,1]){const y=await seek(start+fraction);if(fraction===.5){await page.screenshot({path:`${shots}/${name}-transition-${i+1}-mid.png`});rows.push({transition:i+1,y,...await deck.evaluate(n=>({time:n.dataset.slideTime,panels:[...n.querySelectorAll('[data-slide]')].map(p=>({id:p.dataset.slide,top:p.getBoundingClientRect().top,height:p.getBoundingClientRect().height}))}))});}}
  if(i===0)await page.screenshot({path:`${shots}/${name}-sky.png`});
  if(i===1){await page.waitForTimeout(700);await page.screenshot({path:`${shots}/${name}-e2ee-decoded.png`});}
  if(i===2)await page.screenshot({path:`${shots}/${name}-piano.png`});
  for(const fraction of [.75,.5,.25,0])await seek(start+fraction);
 }
 await seek(6.3);await page.mouse.move(width*.5,height*.6);await page.mouse.wheel(0,1200);await page.waitForTimeout(350);await page.locator('nav a[href="#experience"]').click();await page.waitForTimeout(1200);await page.screenshot({path:`${shots}/${name}-fidt-after-pin.png`});
 await page.locator('#contact').scrollIntoViewIfNeeded();await page.waitForTimeout(1000);await page.screenshot({path:`${shots}/${name}-contact.png`});
 await page.locator('nav a[href="#work"]').click();await page.waitForTimeout(120);await page.screenshot({path:`${shots}/${name}-work-nav.png`});
 evidence.push({name,width,height,bounds,rows,errors});const video=page.video();await context.close();await video.saveAs(`${videos}/${name}-three-transitions.webm`);
}
for(const[name,width,height,reduced,js]of[['mobile',390,844,false,true],['reduced',1440,900,true,true],['no-js',1440,900,false,false]]){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference',javaScriptEnabled:js});await p.goto('http://127.0.0.1:4331/');await p.waitForTimeout(1100);await p.screenshot({path:`${shots}/${name}-stacked.png`,fullPage:true});evidence.push({name,pins:await p.locator('.pin-spacer').count(),inert:await p.locator('[data-slide][inert]').count(),canvases:await p.locator('canvas').count()});await p.close();}
await browser.close();await writeFile(`${shots}/evidence.json`,JSON.stringify(evidence,null,2));console.log(evidence.map(({rows,...v})=>v));
