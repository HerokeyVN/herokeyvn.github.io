import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));await mkdir(path.join(dir,'art'),{recursive:true});
const browser=await chromium.launch();const page=await browser.newPage();
await page.goto('http://127.0.0.1:4330/design-explorations/2026-12-10-ordered-dither/');
const evidence=[];
for(const [device,width,height] of [['desktop',720,540],['mobile',346,282]]){
const result=await page.evaluate(async({width,height})=>{
 const {renderObject}=await import('./render-object.mjs');const r=renderObject(width,height,3);
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d');
 const data={};for(const name of ['grayscale','dither']){ctx.putImageData(new ImageData(r[name],width,height),0,0);data[name]=canvas.toDataURL('image/png').split(',')[1];}
 return {...data,meta:r.meta};
},{width,height});
for(const name of ['grayscale','dither'])await writeFile(path.join(dir,`art/${device}-${name}.png`),Buffer.from(result[name],'base64'));
evidence.push({...result.meta,device});
}
await browser.close();await writeFile(path.join(dir,'art/render.json'),JSON.stringify(evidence,null,2));console.log(evidence);
