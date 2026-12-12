import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const ids=['01_hero','02_fidt_auth','03_sky_sheet','04_e2ee','05_piano','06_skycheckscam','07_bots','08_tools','09_outro_shield'];
const phases=[.25,.74,.68,.52,.55,.65,.70,.78,.48];
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl']});const page=await browser.newPage({viewport:{width:1920,height:927}});
await page.goto(process.env.PREVIEW_URL||'http://localhost:4335');await page.waitForFunction(()=>document.querySelector('main').dataset.webgl==='ready');await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(900);
for(let i=0;i<9;i++){const png=await page.evaluate(({i,phase})=>{window.cinematicAudit.scene(i,phase);return document.querySelector('.particle-stage canvas').toDataURL();},{i,phase:phases[i]});await writeFile(`public/media/cinematic/posters/${ids[i]}.png`,Buffer.from(png.split(',')[1],'base64'));}
await browser.close();console.log('Exported nine original V7 scene posters, ASCII 6.5 / 2.5.');
