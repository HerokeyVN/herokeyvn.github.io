import{chromium}from'@playwright/test';import{mkdir,writeFile}from'node:fs/promises';
const dir='design-explorations/screenshots/ordered',recordings='design-explorations/recordings/ordered';await mkdir(dir,{recursive:true});await mkdir(recordings,{recursive:true});const browser=await chromium.launch();const evidence=[];
for(const[name,width,height]of[['desktop',1440,900],['wide',1920,927],['mobile',390,844]]){
 const context=await browser.newContext({viewport:{width,height},recordVideo:{dir:recordings,size:{width,height}}});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4331/');await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1250);
 await page.screenshot({path:`${dir}/${name}-hero.png`});const initial=await page.locator('[data-sculpture]').getAttribute('data-renderer');
 for(const y of [80,160,240,320,240,160,80,0]){await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(180);if(y===160||y===320)await page.screenshot({path:`${dir}/${name}-scroll-${y}.png`});}
 for(const selector of ['#work','.secondary-project','.identity-diagram','.repo-groups','.contact']){await page.locator(selector).first().scrollIntoViewIfNeeded();await page.waitForTimeout(1250);await page.locator(selector).first().screenshot({path:`${dir}/${name}-${selector.replace(/[^a-z-]/g,'')}.png`});}
 await page.mouse.wheel(0,-1800);await page.waitForTimeout(250);await page.mouse.wheel(0,2400);await page.waitForTimeout(250);await page.mouse.wheel(0,-99999);await page.waitForTimeout(500);
 await page.screenshot({path:`${dir}/${name}-returned.png`});await page.screenshot({path:`${dir}/${name}-full.png`,fullPage:true});
 await page.setViewportSize({width:width>700?600:1024,height});await page.waitForTimeout(350);await page.setViewportSize({width,height});await page.waitForTimeout(500);
 await page.emulateMedia({reducedMotion:'reduce'});await page.screenshot({path:`${dir}/${name}-reduced.png`});evidence.push({name,width,height,initial,afterReduced:await page.locator('canvas').count(),errors});
 const video=page.video();await context.close();await video.saveAs(`${recordings}/${name}-forward-reverse.webm`);
}
await browser.close();await writeFile(`${dir}/capture.json`,JSON.stringify(evidence,null,2));console.log(evidence);
