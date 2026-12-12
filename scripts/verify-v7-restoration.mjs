import {chromium} from '@playwright/test';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const dir='design-reviews/cinematic-v7/restoration-2026-12-12';await mkdir(dir,{recursive:true});
const original=await readFile('reference-material/cinematic-v7/3d_dot_matrix_portfolio_particle_flow_v7.html','utf8');
const port=await readFile('app/lib/v7/source-engine.js','utf8');
const functions=['evalHero','evalFIDT','evalSkySheet','evalE2EE','evalPiano','evalCheckScam','evalBots','evalTools','evalOutroShield','buildHeraldicShieldGroup'];
function body(s,name){const start=s.indexOf('    function '+name+'(');let end=s.indexOf('\n    function ',start+1);const comment=s.indexOf('\n    // SCENE',start+1);if(comment>0&&comment<end)end=comment;if(name==='evalOutroShield')end=s.indexOf('\n    const EVALUATORS',start);if(name==='buildHeraldicShieldGroup')end=s.indexOf('\n    const outroShieldGroup',start);return s.slice(start,end).trim();}
const provenance=functions.map(name=>({name,verbatim:body(original,name)===body(port,name)}));
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl']});
const c=await b.newContext({viewport:{width:1920,height:927},recordVideo:{dir,size:{width:1920,height:927}}});const page=await c.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(process.env.PREVIEW_URL||'http://localhost:3000');await page.waitForFunction(()=>document.querySelector('main').dataset.webgl==='ready');await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1000);
await page.screenshot({path:dir+'/hero.png'});
const scenes=[];
for(let i=0;i<9;i++){
 const frames=[];
 for(const t of [.15,.48,.65,.48]){
  const frame=await page.evaluate(({i,t})=>{window.cinematicAudit.scene(i,t);return {state:window.cinematicAudit.state(),png:document.querySelector('.particle-stage canvas').toDataURL()};},{i,t});
  frames.push({t,state:frame.state,hash:createHash('sha256').update(frame.png).digest('hex')});
  if(t===.48)await writeFile(`${dir}/scene-${i+1}.png`,Buffer.from(frame.png.split(',')[1],'base64'));
 }
 scenes.push({i,moves:frames[0].hash!==frames[1].hash,reverse:frames[1].hash===frames[3].hash,frames});
}
const pairs=[];
for(let i=0;i<9;i++){
 const frames=[];
 for(const p of [0,.25,.5,.75,1,.75,.5,.25,0]){
  const frame=await page.evaluate(({i,p})=>{window.cinematicAudit.seek(i,p);return {state:window.cinematicAudit.state(),png:document.querySelector('.particle-stage canvas').toDataURL()};},{i,p});
  frames.push({p,state:frame.state,hash:createHash('sha256').update(frame.png).digest('hex')});
  if(frames.length<=5)await writeFile(`${dir}/pair-${i+1}-${p*100}.png`,Buffer.from(frame.png.split(',')[1],'base64'));
 }
 pairs.push({i,reverse:frames[2].hash===frames[6].hash&&frames[0].hash===frames[8].hash,frames});
}
await page.reload();await page.waitForFunction(()=>document.querySelector('main').dataset.webgl==='ready');await page.waitForTimeout(800);
const stops=await page.evaluate(()=>window.cinematicAudit.milestones());
for(let i=0;i<9;i++){
 const end=stops[i+1]??await page.evaluate(()=>document.documentElement.scrollHeight-innerHeight);
 const start=await page.evaluate(()=>scrollY);
 for(let n=0;n<18;n++){await page.mouse.wheel(0,(end-start)/18);await page.waitForTimeout(65);}
 if(i===1){await page.mouse.wheel(0,-250);await page.waitForTimeout(250);await page.mouse.wheel(0,250);}
 await page.screenshot({path:`${dir}/page-${i+1}.png`});
}
await page.locator('[data-replay]').click();await page.waitForTimeout(1800);
const video=page.video();await c.close();await video.saveAs(dir+'/desktop-forward-reverse.webm');await video.delete();
const mobile=await b.newContext({viewport:{width:390,height:844},recordVideo:{dir,size:{width:390,height:844}}});const mp=await mobile.newPage();await mp.goto(process.env.PREVIEW_URL||'http://localhost:3000');await mp.evaluate(()=>document.fonts.ready);await mp.waitForTimeout(700);await mp.screenshot({path:dir+'/mobile-hero.png'});await mp.locator('#sky-auto-piano').scrollIntoViewIfNeeded();await mp.screenshot({path:dir+'/mobile-piano.png'});const mobileState=await mp.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,fallback:document.querySelector('main').dataset.webgl}));const mv=mp.video();await mobile.close();await mv.saveAs(dir+'/mobile-walkthrough.webm');await mv.delete();
await writeFile(dir+'/evidence.json',JSON.stringify({provenance,errors,scenes,pairs,mobileState},null,2));await b.close();console.log(JSON.stringify({provenance,errors,scenes:scenes.map(({i,moves,reverse})=>({i,moves,reverse})),pairs:pairs.map(({i,reverse})=>({i,reverse}))},null,2));
