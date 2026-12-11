import{chromium}from'@playwright/test';import{mkdir,writeFile}from'node:fs/promises';
const shots='design-explorations/screenshots/nuxt-motion',videos='design-explorations/recordings/nuxt-motion';await mkdir(shots,{recursive:true});await mkdir(videos,{recursive:true});
const browser=await chromium.launch(),reports=[];
for(const[name,width,height]of[['desktop',1920,927],['mobile',390,844]]){
 const context=await browser.newContext({viewport:{width,height},recordVideo:{dir:videos,size:{width,height}}});const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const states=[];
 async function wheelTo(y){const target=Math.ceil(Math.max(0,y));for(let i=0;i<150;i++){const delta=target-await page.evaluate(()=>scrollY);if(Math.abs(delta)<.1){await page.waitForTimeout(140);if(Math.abs(target-await page.evaluate(()=>scrollY))<.1)return;continue;}await page.mouse.wheel(0,Math.sign(delta)*Math.min(60,Math.abs(delta)));await page.waitForTimeout(40);}throw Error('Wheel target not reached');}
 const clockY=async time=>page.locator('[data-slide-deck]').evaluate((n,time)=>Number(n.dataset.slideStart)+time/7*(Number(n.dataset.slideEnd)-Number(n.dataset.slideStart)),time);

 async function shot(label){await page.screenshot({path:`${shots}/${name}-${label}.png`});states.push({label,url:page.url(),...await page.evaluate(()=>({phase:document.body.dataset.routeTransition||'idle',pins:document.querySelectorAll('.pin-spacer').length,bridge:document.querySelector('.shared-bridge')?.getBoundingClientRect().toJSON(),scroll:scrollY,overflow:document.documentElement.scrollWidth>innerWidth,active:document.querySelector('[data-slide-deck]')?.dataset.activeSlide}))});}
 await page.goto('http://127.0.0.1:4331/');await page.waitForFunction(()=>document.querySelector('main')?.dataset.motion==='ready');await page.waitForTimeout(1100);await shot('hero');
 if(name==='desktop'){await page.mouse.move(1450,560);await wheelTo(await clockY(1.35));await page.waitForTimeout(220);await shot('scene-cover-midpoint');await wheelTo(0);await shot('hero-reverse');}
 await page.locator('nav a').first().click();await page.waitForTimeout(250);await shot('showcase');
 for(const slug of ['sky-sheet-store','fb-messenger-e2ee','sky-auto-piano']){
  if(slug!=='sky-sheet-store'){if(name==='desktop'){await page.mouse.move(1450,560);await wheelTo(await clockY(slug==='fb-messenger-e2ee'?3.4:5.45));await shot(slug+'-cover-midpoint');await wheelTo(await clockY(slug==='fb-messenger-e2ee'?3.95:6));}else{await page.goto('http://127.0.0.1:4331/#'+slug);await page.waitForFunction(()=>document.querySelector('main')?.dataset.motion==='ready');}await page.waitForTimeout(650);}
  await page.locator(`[data-case-link="${slug}"]`).click();await page.waitForFunction(()=>document.body.dataset.routeTransition==='travelling');await page.waitForTimeout(290);await shot(`${slug}-shared`);
  await page.waitForFunction(()=>document.body.dataset.routeTransition==='idle');await page.waitForTimeout(80);await shot(`${slug}-detail`);
  await page.locator('.technical-story').scrollIntoViewIfNeeded();await page.waitForTimeout(300);await shot(`${slug}-technical`);
  await page.locator('.case-topline [data-case-return]').click();await page.waitForFunction(()=>document.body.dataset.routeTransition==='idle');await page.waitForTimeout(120);await shot(`${slug}-returned`);
 }
 if(name==='desktop'){const end=await page.locator('#experience').evaluate(n=>n.getBoundingClientRect().top+scrollY-125);await wheelTo(end);}else await page.locator('nav a[href="#experience"]').click();await page.waitForTimeout(1100);await shot('fidt');
 const video=page.video();await context.close();await video.saveAs(`${videos}/${name}-shared-cases.webm`);await video.delete();reports.push({name,width,height,errors,states});
}
const reduced=await browser.newPage({viewport:{width:1920,height:927},reducedMotion:'reduce'});await reduced.goto('http://127.0.0.1:4331/#work');await reduced.waitForTimeout(1000);await reduced.locator('[data-case-link="sky-sheet-store"]').click();await reduced.waitForTimeout(300);await reduced.screenshot({path:`${shots}/reduced-detail.png`});reports.push({name:'reduced',bridge:await reduced.locator('.shared-bridge').count(),pins:await reduced.locator('.pin-spacer').count()});await browser.close();await writeFile(`${shots}/evidence.json`,JSON.stringify(reports,null,2));console.log(reports.map(r=>({name:r.name,errors:r.errors,states:r.states?.length})));
