import {expect,test,type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const matrix=[[1920,927],[1440,900],[1280,720],[1180,760],[1024,768],[768,1024],[701,800],[700,800],[601,800],[600,800],[576,800],[430,820],[390,844],[360,800],[320,700]];
async function ready(page:Page){await page.goto('/');await page.evaluate(()=>document.fonts.ready);await expect(page.locator('main')).toHaveAttribute('data-motion','ready');}
async function seek(page:Page,y:number){await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(120);}

test('verified work, identity and authorization boundaries survive the redesign',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await ready(page);
 await expect(page.getByRole('heading',{level:1})).toHaveAccessibleName('Lâm — Backend Developer');await expect(page.getByRole('link',{name:'View work'})).toBeInViewport();
 expect(await page.locator('[data-project]').evaluateAll(ns=>ns.map(n=>n.getAttribute('data-project')))).toEqual(['sky-sheet-store','fb-messenger-e2ee','sky-auto-piano','skycheckscam','fca-unofficial','Y2TB-Bot','SkyLoader','SkyToolkit']);
 await expect(page.locator('.hero img[src*=sky-sheet]')).toHaveCount(0);await expect(page.locator('.hero picture')).toHaveCount(1);await expect(page.getByRole('link',{name:/Download CV/})).toHaveCount(0);
 for(const href of ['https://skysheet.store/','https://github.com/HerokeyVN/FB-Messenger-E2EE','https://github.com/HerokeyVN/Sky-Auto-Piano','https://skycheckscam.com/','https://github.com/VangBanLaNhat/fca-unofficial','https://github.com/VangBanLaNhat/Y2TB-Bot','https://github.com/HerokeyVN/SkyLoader','https://github.com/HerokeyVN/SkyToolkit','mailto:herokey2018@gmail.com'])await expect(page.locator(`main a[href="${href}"]`)).toHaveCount(1);
 await expect(page.locator('.identity-diagram li')).toHaveCount(3);await expect(page.locator('.identity-diagram code')).toHaveText('{ admin_access: true }');await expect(page.locator('.identity-diagram')).toContainText('The integrating backend owns end-user permission checks.');await expect(page.locator('[data-project=sky-auto-piano]')).toContainText('Discontinued');await expect(page.locator('[data-project=fb-messenger-e2ee]')).toContainText('v0.1.10');expect(errors).toEqual([]);
});

test('no-JS and reduced motion retain the approved poster and useful content',async({browser,page,baseURL})=>{
 const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:390,height:844}});const staticPage=await context.newPage();await staticPage.goto('/');await expect(staticPage.getByRole('link',{name:'View work'})).toBeVisible();await expect(staticPage.locator('[data-sculpture] canvas')).toHaveCount(0);await expect(staticPage.locator('.art img')).toBeVisible();await context.close();
 await page.emulateMedia({reducedMotion:'reduce'});await ready(page);await expect(page.locator('[data-sculpture] canvas')).toHaveCount(0);expect(await page.locator('.project-preview img').evaluate(n=>getComputedStyle(n).clipPath)).toBe('none');await expect(page.locator('.identity-diagram li')).toHaveCount(3);
});

test('responsive matrix keeps artwork clear of text and native anchors usable',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await ready(page);
 for(const[w,h]of matrix){await page.setViewportSize({width:w!,height:h!});await page.waitForFunction(()=>[...document.images].filter(i=>i.loading!=='lazy').every(i=>i.complete&&i.naturalWidth>0));const report=await page.evaluate(()=>{const a=document.querySelector('.art')!.getBoundingClientRect(),t=document.querySelector('.intro')!.getBoundingClientRect();return {overflow:document.documentElement.scrollWidth>innerWidth,overlap:a.left<t.right&&a.right>t.left&&a.top<t.bottom&&a.bottom>t.top,images:[...document.images].filter(i=>i.loading!=='lazy').every(i=>i.complete&&i.naturalWidth>0)};});expect(report,`${w}x${h}`).toEqual({overflow:false,overlap:false,images:true});}
 await page.getByRole('link',{name:'View work'}).click();await expect(page).toHaveURL(/#work$/);await expect(page.getByRole('heading',{name:'Selected Work'})).toBeInViewport();await page.locator('nav a[href="#experience"]').click();await expect(page.getByRole('heading',{name:'Identity is the foundation.'})).toBeInViewport();
});

test('WebGL preserves square binary cells and deterministic reverse scroll, resize and fallback',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await ready(page);await expect(page.locator('[data-sculpture]')).toHaveAttribute('data-renderer','ready');await page.waitForTimeout(1100);
 const pixels=()=>page.evaluate(()=>{document.dispatchEvent(new Event('visibilitychange'));const c=document.querySelector('canvas')!,gl=c.getContext('webgl2')!;const p=new Uint8Array(c.width*c.height*4);gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,p);let badPalette=0,badCells=0,lit=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const k=(y*c.width+x)*4;if(p[k+3]){if(p[k]!==0&&p[k]!==226)badPalette++;if(p[k]!==p[k+1]||p[k]!==p[k+2])badPalette++;if(p[k]===226)lit++;}const top=c.height-1-y,top0=Math.floor(top/3)*3,y0=c.height-1-top0,x0=Math.floor(x/3)*3,ref=(y0*c.width+x0)*4;if(p[k]!==p[ref]||p[k+3]!==p[ref+3])badCells++;}return{badPalette,badCells,lit};});
 for(const y of [0,190,380,190]){await seek(page,y);const r=await pixels();expect(r.badPalette).toBe(0);expect(r.badCells).toBe(0);expect(r.lit).toBeGreaterThan(10000);}
 const rotation=await page.locator('[data-sculpture]').getAttribute('data-scene-rotation');await seek(page,450);await seek(page,190);expect(await page.locator('[data-sculpture]').getAttribute('data-scene-rotation')).toBe(rotation);
 await page.setViewportSize({width:390,height:844});await expect(page.locator('canvas')).toHaveCount(0);await page.setViewportSize({width:1440,height:900});await expect(page.locator('canvas')).toHaveCount(2);await expect(page.locator('[data-sculpture]')).toHaveAttribute('data-renderer','ready');
 await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('canvas')).toHaveCount(0);await page.emulateMedia({reducedMotion:'no-preference'});await expect(page.locator('[data-sculpture]')).toHaveAttribute('data-renderer','ready');await page.locator('[data-sculpture] canvas[hidden]').evaluate(c=>(c as HTMLCanvasElement).getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext());await expect(page.locator('[data-sculpture]')).toHaveAttribute('data-renderer','fallback');await expect(page.locator('.art picture')).toBeVisible();
});

test('opaque scenes cover upward at 35 and 65 percent, recede to 94 percent and reverse exactly',async({page})=>{
 await page.setViewportSize({width:1920,height:927});await ready(page);await expect(page.locator('[data-slide-deck]')).toHaveClass(/is-slideshow/);await expect(page.locator('.pin-spacer')).toHaveCount(1);await expect(page.locator('[class*=gsap-marker]')).toHaveCount(0);
 const bounds=await page.locator('[data-slide-deck]').evaluate(n=>({start:Number((n as HTMLElement).dataset.slideStart),end:Number((n as HTMLElement).dataset.slideEnd)}));
 const at=async(time:number)=>seek(page,Math.ceil(bounds.start+time/7*(bounds.end-bounds.start)));
 for(const[i,start]of [.85,2.9,4.95].entries()){
  const measure=()=>page.locator('[data-slide-stage]').evaluate((stage,index)=>{const s=stage.getBoundingClientRect(),panels=stage.querySelectorAll<HTMLElement>('[data-slide]'),old=panels[index]!,next=panels[index+1]!,surface=old.querySelector<HTMLElement>('.scene-surface')!,edge=next.querySelector<HTMLElement>('.transition-edge')!,m=new DOMMatrix(getComputedStyle(surface).transform);const x=s.left+s.width*.5,y=next.getBoundingClientRect().top+35,hit=document.elementFromPoint(x,y)?.closest<HTMLElement>('[data-slide]');return {height:s.height,out:old.getBoundingClientRect().top-s.top,in:next.getBoundingClientRect().top-s.top,surfaceTop:surface.getBoundingClientRect().top-s.top,scale:m.a,opacity:[getComputedStyle(old).opacity,getComputedStyle(next).opacity],background:getComputedStyle(next).backgroundColor,z:[Number(getComputedStyle(old).zIndex),Number(getComputedStyle(next).zIndex)],edgeDelta:edge.getBoundingClientRect().top-next.getBoundingClientRect().top,edgeClip:getComputedStyle(edge).clipPath,hit:hit?.dataset.slide,next:next.dataset.slide,inert:next.inert};},i);
  for(const fraction of [.35,.65]){
   if(i===0){
    const target=Math.ceil(bounds.start+(start+fraction)/7*(bounds.end-bounds.start));
    await page.mouse.move(1450,560);
    for(let step=0;step<50;step++){const delta=target-await page.evaluate(()=>scrollY);if(Math.abs(delta)<.1){await page.waitForTimeout(120);if(Math.abs(target-await page.evaluate(()=>scrollY))<.1)break;continue;}await page.mouse.wheel(0,Math.sign(delta)*Math.min(40,Math.abs(delta)));await page.waitForTimeout(35);}
    await page.waitForTimeout(120);
   }else await at(start+fraction);
   const before=await measure();expect(Math.abs(before.in-before.height*(1-fraction))).toBeLessThan(2);expect(Math.abs(before.out)).toBeLessThan(1);expect(before.surfaceTop).toBeLessThan(0);expect(before.scale).toBeLessThan(1);expect(before.opacity).toEqual(['1','1']);expect(before.background).toBe('rgb(16, 16, 16)');expect(before.z[1]!).toBeGreaterThan(before.z[0]!);if(fraction===.65){expect(before.hit).toBe(before.next);expect(before.inert).toBe(false);}else expect(before.inert).toBe(true);expect(before.edgeDelta).toBeCloseTo(-30,0);expect(before.edgeClip).toContain('0%');
   if(fraction===.65)expect(before.scale).toBeCloseTo(.94,3);
   if(i===0&&fraction===.65){
    // Inspect the composed screenshot: framebuffer readback alone missed an occluded WebGL layer.
    const screenshot=await page.screenshot({clip:{x:1050,y:220,width:450,height:120}});
    const lit=await page.evaluate(async url=>{const img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d')!;ctx.drawImage(img,0,0);const data=ctx.getImageData(0,0,c.width,c.height).data;let count=0;for(let k=0;k<data.length;k+=4)if(data[k]!>150)count++;return count;},'data:image/png;base64,'+screenshot.toString('base64'));
    expect(lit).toBeGreaterThan(1000);
   }
   await at(start+.9);await at(start+fraction);const reverse=await measure();expect(reverse.in).toBeCloseTo(before.in,0);expect(reverse.scale).toBeCloseTo(before.scale,3);
  }
  await at(start+1);const rest=await measure();expect(Math.abs(rest.in)).toBeLessThan(1);expect(rest.edgeClip).toContain('100%');await expect(page.locator('[data-slide]').nth(i)).toHaveAttribute('inert','');if(i===2){const surface=page.locator('[data-slide=sky-auto-piano] .scene-surface');expect(await surface.evaluate(n=>n.scrollHeight-n.clientHeight)).toBeLessThanOrEqual(1);}
 }
 await at(2.1);const beforeWheel=await page.evaluate(()=>scrollY);await page.mouse.move(1000,420);await page.mouse.wheel(0,180);await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(beforeWheel+100);await page.mouse.wheel(0,-180);await expect.poll(()=>page.evaluate(()=>scrollY)).toBeLessThan(beforeWheel+50);
 await at(6.3);await expect(page.locator('[data-slide=sky-auto-piano] a').first()).toBeInViewport();const pianoY=await page.evaluate(()=>scrollY);await page.mouse.move(1450,560);await page.mouse.wheel(0,180);await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(pianoY+100);await at(7);const gap=await page.evaluate(()=>document.querySelector('#experience')!.getBoundingClientRect().top-document.querySelector('[data-slide-deck]')!.getBoundingClientRect().bottom);expect(gap).toBeGreaterThanOrEqual(0);expect(gap).toBeLessThan(80);
 await page.locator('nav a[href="#experience"]').click();await expect(page.getByRole('heading',{name:'Identity is the foundation.'})).toBeInViewport();await expect(page.locator('.identity-diagram code')).toBeVisible();
});

test('timeline anchors, focus isolation and E2EE decode survive fast seeks and reentry',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await ready(page);await page.getByRole('link',{name:'View work'}).click();await expect(page).toHaveURL(/#work$/);await expect(page.locator('[data-slide-deck]')).toHaveAttribute('data-active-slide','sky-sheet-store');await expect(page.locator('[data-project=sky-sheet-store] .project-link')).toBeInViewport();
 expect(await page.locator('[data-slide][inert]').count()).toBe(3);await page.keyboard.press('Tab');expect(await page.evaluate(()=>document.activeElement?.closest('[data-slide]')?.hasAttribute('inert')??false)).toBe(false);
 const labels=JSON.parse((await page.locator('[data-slide-deck]').getAttribute('data-slide-labels'))!);const title=page.locator('[data-project-title="fb-messenger-e2ee"]');
 await seek(page,Math.ceil(labels['fb-messenger-e2ee']));await expect(title).toHaveAttribute('data-decode','running');await expect(title).toHaveText('FB-Messenger-E2EE',{timeout:2000});const visits=Number(await title.getAttribute('data-decode-visits'));
 await seek(page,Math.ceil(labels['sky-auto-piano']));await seek(page,Math.ceil(labels['sky-sheet-store']));await seek(page,Math.ceil(labels['sky-auto-piano']));expect(Number(await title.getAttribute('data-decode-visits'))).toBe(visits);await expect(title).toHaveText('FB-Messenger-E2EE');
 await seek(page,Math.ceil(labels['fb-messenger-e2ee']));await expect(title).toHaveAttribute('data-decode','running');await seek(page,Math.ceil(labels['sky-auto-piano']));await expect(title).toHaveText('FB-Messenger-E2EE');
 await page.goto('/#work');await expect(page.locator('[data-slide-deck]')).toHaveAttribute('data-active-slide','sky-sheet-store');await page.goto('/#fb-messenger-e2ee');await expect(page.locator('[data-slide-deck]')).toHaveAttribute('data-active-slide','fb-messenger-e2ee');await expect(title).toHaveText('FB-Messenger-E2EE',{timeout:2000});
 await page.setViewportSize({width:390,height:844});await expect(page.locator('.pin-spacer')).toHaveCount(0);await expect(page.locator('[data-slide][inert]')).toHaveCount(0);await expect(page.locator('.project-notes[open]')).toHaveCount(3);expect(await page.locator('.project-preview img').evaluate(n=>getComputedStyle(n).clipPath)).toBe('none');
 await page.setViewportSize({width:1440,height:900});await expect(page.locator('.pin-spacer')).toHaveCount(1);await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('.pin-spacer')).toHaveCount(0);await expect(page.locator('[data-slide][inert]')).toHaveCount(0);await expect(page.locator('canvas')).toHaveCount(0);
});

test('keyboard focus, contrast and semantics remain accessible',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await ready(page);await page.keyboard.press('Tab');await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();await page.keyboard.press('Enter');await page.getByRole('link',{name:'View work'}).focus();await expect(page.getByRole('link',{name:'View work'})).toBeFocused();expect(await page.getByRole('link',{name:'View work'}).evaluate(n=>getComputedStyle(n).outlineStyle)).not.toBe('none');
 const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();expect(results.violations).toEqual([]);
});
