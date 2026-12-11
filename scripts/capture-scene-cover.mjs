import{chromium}from'@playwright/test';
import{mkdir,writeFile}from'node:fs/promises';
const shots='design-explorations/screenshots/scene-cover',videos='design-explorations/recordings/scene-cover';
await mkdir(shots,{recursive:true});await mkdir(videos,{recursive:true});
const browser=await chromium.launch();const context=await browser.newContext({viewport:{width:1920,height:927},recordVideo:{dir:videos,size:{width:1920,height:927}}});
const page=await context.newPage(),errors=[],states=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:4331/');await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1200);
const deck=page.locator('[data-slide-deck]'),bounds=await deck.evaluate(n=>({start:Number(n.dataset.slideStart),end:Number(n.dataset.slideEnd)}));
await page.mouse.move(1450,560);
async function wheelTo(target){
 const y=Math.max(0,Math.ceil(target));
 for(let i=0;i<450;i++){
  const current=await page.evaluate(()=>scrollY),delta=y-current;
  if(Math.abs(delta)<2){await page.waitForTimeout(180);if(Math.abs(y-await page.evaluate(()=>scrollY))<2)return;continue;}
  await page.mouse.wheel(0,Math.sign(delta)*Math.min(40,Math.abs(delta)));await page.waitForTimeout(35);
 }
 throw Error(`Wheel scroll did not reach ${y}; actual ${await page.evaluate(()=>scrollY)}`);
}
const clockY=t=>bounds.start+t/7*(bounds.end-bounds.start);
async function capture(name){
 await page.screenshot({path:`${shots}/${name}.png`});
 states.push({name,...await deck.evaluate(n=>({scroll:scrollY,time:n.dataset.slideTime,active:n.dataset.activeSlide,panels:[...n.querySelectorAll('[data-slide]')].map(p=>({id:p.dataset.slide,top:p.getBoundingClientRect().top,surface:p.querySelector('.scene-surface').getBoundingClientRect().toJSON(),transform:getComputedStyle(p.querySelector('.scene-surface')).transform,edge:p.querySelector('.transition-edge')?.getBoundingClientRect().toJSON(),edgeClip:p.querySelector('.transition-edge')?getComputedStyle(p.querySelector('.transition-edge')).clipPath:null}))}))});
}
await capture('hero-0');
await wheelTo(clockY(.85+.35));await page.waitForTimeout(400);await capture('hero-sky-35');
await wheelTo(clockY(.85+.65));await page.waitForTimeout(400);await capture('hero-sky-65');
await wheelTo(0);await page.waitForTimeout(450);await capture('hero-reversed');
for(const[i,start]of [.85,2.9,4.95].entries()){
 await wheelTo(clockY(start+.5));await page.waitForTimeout(350);await capture(`transition-${i+1}-50`);
 await wheelTo(clockY(start+1.15));await page.waitForTimeout(750);await capture(['sky-rest','e2ee-decoded','piano-rest'][i]);
}
const fidtY=await page.locator('#experience').evaluate(n=>n.getBoundingClientRect().top+scrollY-125);
await wheelTo(fidtY);await page.waitForTimeout(1200);await capture('fidt-after-three-covers');
await page.locator('nav a[href="#work"]').click();await page.waitForTimeout(150);await capture('work-nav');
const video=page.video();await context.close();await video.saveAs(`${videos}/1920x927-wheel-covers-forward-reverse.webm`);await video.delete();
const fallbacks=[];
for(const[name,width,height,reduced,js]of[['mobile',390,844,false,true],['reduced',1920,927,true,true],['no-js',1920,927,false,false]]){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference',javaScriptEnabled:js});await p.goto('http://127.0.0.1:4331/');await p.waitForTimeout(1100);await p.screenshot({path:`${shots}/${name}-stacked.png`,fullPage:true});fallbacks.push({name,pins:await p.locator('.pin-spacer').count(),inert:await p.locator('[data-slide][inert]').count(),bands:await p.locator('.transition-edge:visible').count(),canvas:await p.locator('canvas').count()});await p.close();
}
await browser.close();await writeFile(`${shots}/evidence.json`,JSON.stringify({viewport:{width:1920,height:927},bounds,states,errors,fallbacks},null,2));console.log({states:states.length,errors,fallbacks});
