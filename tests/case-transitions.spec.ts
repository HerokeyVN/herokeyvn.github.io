import {test,expect} from '@playwright/test';
const waitHome=async(page:any)=>{await page.goto('/');await expect(page.locator('main')).toHaveAttribute('data-motion','ready');};
const work=async(page:any,slug='sky-sheet-store')=>{await page.goto('/#'+slug);await expect(page.locator('main')).toHaveAttribute('data-motion','ready');if(await page.locator('.pin-spacer').count())await expect(page.locator('[data-slide-deck]')).toHaveAttribute('data-active-slide',slug);};

test('shared media survives a real route commit and returns to its selected project',async({page})=>{
 await page.setViewportSize({width:1920,height:927});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await work(page);
 const source=await page.locator('#sky-sheet-store [data-shared="sky-sheet-store"]').boundingBox();
 await page.locator('#sky-sheet-store [data-case-link="sky-sheet-store"]').click();
 await expect(page).toHaveURL(/\/work\/sky-sheet-store/);await expect(page.locator('body')).toHaveAttribute('data-route-transition','travelling');
 const bridge=page.locator('.shared-bridge');await expect(bridge).toHaveCount(1);await expect(page.locator('main')).toHaveAttribute('data-page','sky-sheet-store');
 await expect.poll(async()=>{const box=await bridge.boundingBox();return box?Math.abs(box.width-source!.width):0;}).toBeGreaterThan(15);
 await expect(bridge).toHaveCount(0,{timeout:4000});await expect(page.locator('[data-case-heading]')).toBeFocused();await expect(page.locator('.pin-spacer')).toHaveCount(0);await expect(page.locator('[data-sculpture] canvas')).toHaveCount(0);
 await page.locator('.case-topline [data-case-return]').click();await expect(page).toHaveURL(/\/#sky-sheet-store$/);await expect(page.locator('.shared-bridge')).toHaveCount(0,{timeout:4000});await expect(page.locator('main')).toHaveAttribute('data-chapter','2');await expect(page.locator('.pin-spacer')).toHaveCount(0);await expect(page.locator('#sky-sheet-store [data-case-link="sky-sheet-store"]')).toBeFocused();expect(errors).toEqual([]);
});

test('all cases deep-link, animate explanatory flows and navigate Back without duplicate pins',async({page})=>{test.setTimeout(120000);
 for(const slug of ['sky-sheet-store','fb-messenger-e2ee','sky-auto-piano']){
  await work(page,slug);await page.locator(`#${slug} [data-case-link="${slug}"]`).click();await expect(page.locator('main')).toHaveAttribute('data-page',slug);await expect(page.locator('.shared-bridge')).toHaveCount(0,{timeout:5000});
  await expect(page.locator('.technical-story')).toContainText('Sample');await page.locator('.technical-story').scrollIntoViewIfNeeded();await expect(page.locator('.signal-track')).toBeVisible();
  const stops=await page.locator('.technical-story').evaluate(n=>{const r=n.getBoundingClientRect();return{start:r.top+scrollY-innerHeight*.72,end:r.bottom+scrollY-innerHeight*.55};});
  await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),Math.max(0,stops.start));await page.waitForTimeout(100);const before=await page.locator('[data-flow-trace]').evaluate(n=>parseFloat(getComputedStyle(n).strokeDashoffset));
  await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),stops.end);await page.waitForTimeout(100);const after=await page.locator('[data-flow-trace]').evaluate(n=>parseFloat(getComputedStyle(n).strokeDashoffset));expect(before-after).toBeGreaterThan(100);
  await page.goBack();await expect(page.locator('main')).toHaveAttribute('data-page','home');await expect(page.locator('.shared-bridge')).toHaveCount(0,{timeout:5000});expect(await page.locator('.pin-spacer').count()).toBeLessThanOrEqual(1);
  await page.goto('/work/'+slug);await expect(page.locator('[data-case-heading]')).toBeVisible();await expect(page.locator('.detail-media')).toHaveAttribute('data-shared',slug);
 }
});

test('rapid case navigation, resize and reduced motion release the bridge',async({page})=>{
 await work(page);await page.locator('#sky-sheet-store [data-case-link="sky-sheet-store"]').click();await expect(page.locator('main')).toHaveAttribute('data-page','sky-sheet-store');
 await page.setViewportSize({width:390,height:844});await expect(page.locator('.shared-bridge')).toHaveCount(0);await expect(page.locator('body')).toHaveAttribute('data-route-transition','idle');
 await page.locator('.next-case').click();await expect(page.locator('main')).toHaveAttribute('data-page','fb-messenger-e2ee');await page.locator('.next-case').click();await expect(page.locator('main')).toHaveAttribute('data-page','sky-auto-piano');await expect(page.locator('.shared-bridge')).toHaveCount(0,{timeout:5000});
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('.case-topline [data-case-return]').click();await expect(page.locator('main')).toHaveAttribute('data-page','home');await expect(page.locator('.pin-spacer')).toHaveCount(0);await expect(page.locator('.shared-bridge')).toHaveCount(0);await expect(page.locator('[data-case-link="sky-auto-piano"]')).toBeVisible();await expect(page.locator('#sky-auto-piano [data-case-link="sky-auto-piano"]')).toBeFocused();
 await page.locator('[data-case-link="sky-auto-piano"]').click();await expect(page.locator('[data-case-heading]')).toHaveText('Sky Auto Piano');await expect(page.locator('.shared-bridge')).toHaveCount(0);
});

test('static detail routes keep facts, media and navigation without JavaScript',async({browser,baseURL})=>{
 const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:390,height:844}});const page=await context.newPage();
 for(const slug of ['sky-sheet-store','fb-messenger-e2ee','sky-auto-piano']){await page.goto('/work/'+slug);await expect(page.locator('h1')).toBeVisible();await expect(page.locator('.detail-media')).toBeVisible();await expect(page.locator('.technical-story')).toBeVisible();await expect(page.locator('.case-topline a')).toHaveAttribute('href',`/#${slug}`);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await context.close();
});
