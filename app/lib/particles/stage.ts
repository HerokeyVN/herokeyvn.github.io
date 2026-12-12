import * as THREE from 'three';
import {createSourceEngine} from '../v7/source-engine.js';
import {IDS} from '~/data/chapters';
export {IDS};
const WIDTH=1920,HEIGHT=1080,PITCH=typeof window!=='undefined'&&6.5;
// A persistent slot for every possible canonical raster cell. Sparse surfaces
// repeat positions, never fade in replacement images or respawn random particles.
const COUNT=Math.ceil(WIDTH/PITCH)*Math.ceil(HEIGHT/PITCH);
const vertex=`attribute vec3 destination;attribute float tone;attribute float destinationTone;
uniform float progress;uniform float pitch;uniform vec2 resolution;uniform float pairIndex;uniform vec2 pointer;uniform vec2 pointerLag;uniform float pointerTime;varying float signal;varying vec2 glyphCenter;
float hash21(vec4 v){return fract(sin(dot(v,vec4(12.9898,78.233,37.719,19.137)))*43758.5453);}
void main(){
 float p=progress;
 float h=hash21(vec4(position.xy,destination.xy));
 float localP=clamp((p-h*0.30)/0.70,0.0,1.0);
 float e=localP*localP*(3.0-2.0*localP);
 float arc=sin(localP*3.14159265);
 vec3 q=mix(position,destination,e);
 float ax=position.x,ay=position.y,bx=destination.x,by=destination.y;
 if(pairIndex<0.5){
  // 01 Hero -> 02 FIDT: curved upward-rightward orbital peel into trust boundaries
  q.x+=arc*(0.16*cos(ax*3.5+ay*2.0)+0.08*sin(localP*3.14159265));
  q.y+=arc*(0.20*sin(ax*2.7-ay*3.1)+0.06);
 }else if(pairIndex<1.5){
  // 02 FIDT -> 03 Sky Sheet: identity paths unthread into horizontal stave waves
  q.x+=arc*0.14*sin(ay*10.0+localP*3.14159265);
  q.y+=arc*0.10*cos(ax*6.0)*(1.0-0.5*abs(ay));
 }else if(pairIndex<2.5){
  // 03 Sky Sheet -> 04 E2EE: staves condense into transport channel
  q.y=mix(q.y,q.y*0.45,arc*0.72)+arc*0.05*sin(ax*14.0);
  q.x+=arc*0.18*(bx>=ax?1.0:-1.0)*(0.5+0.5*cos(ay*8.0));
 }else if(pairIndex<3.5){
  // 04 E2EE -> 05 Piano: packet streams arc up and cascade down onto piano keys
  q.y+=arc*(0.24*(0.5+0.5*sin(ax*12.0))+0.08);
  q.x+=arc*0.09*sin(ay*9.0+ax*4.0);
 }else if(pairIndex<4.5){
  // 05 Piano -> 06 SkyCheckScam: keyboard keys split into two comparative record streams
  float side=bx>=0.0?1.0:-1.0;
  q.x+=arc*(0.22*side+0.06*sin(ay*11.0));
  q.y+=arc*0.12*cos(ax*8.0);
 }else if(pairIndex<5.5){
  // 06 SkyCheckScam -> 07 Bots: dual records branch into bot event pipeline traces
  float ang=atan(by-ay,bx-ax+0.0001)+0.65*sin(ax*7.0+ay*5.0);
  q.x+=arc*0.17*cos(ang);
  q.y+=arc*0.17*sin(ang);
 }else if(pairIndex<6.5){
  // 07 Bots -> 08 Tools: parallel paths converge into modular tool blocks
  q.x=mix(q.x,q.x*0.68,arc*0.65)+arc*0.07*sin(ay*12.0);
  q.y+=arc*0.16*(0.5-abs(ax));
 }else if(pairIndex<7.5){
  // 08 Tools -> 09 Outro Shield: radial vortex coalescing into heraldic Shield/V
  float r=length(vec2(ax,ay));
  float ang=atan(ay,ax+0.0001)+arc*1.15;
  q.xy=mix(q.xy,vec2(cos(ang),sin(ang))*r,arc*0.38);
  q.y+=arc*0.08*cos(r*6.0);
 }else{
  // 09 Outro Shield -> 01 Hero replay: controlled reverse spiral unwind
  float r=length(vec2(ax,ay));
  float ang=atan(ay,ax+0.0001)-arc*1.25;
  q.xy=mix(q.xy,vec2(cos(ang),sin(ang))*r,arc*0.42);
 }
 // Wobble near the live cursor, then flee from its lagged position:
 // each character reacts after its own random 200-800ms delay.
 float ph=h;
 vec2 wd=vec2((q.x-pointer.x)*1.7778,q.y-pointer.y);
 float wob=smoothstep(0.19,0.0,length(wd));
 q.xy+=vec2(sin(pointerTime*26.0+ph*40.0),cos(pointerTime*31.0+ph*47.0))*0.006*wob;
 vec2 pd=vec2((q.x-pointerLag.x)*1.7778,q.y-pointerLag.y);
 float pdist=length(pd);
 float repel=smoothstep(0.14+ph*0.10,0.0,pdist);
 vec2 pdir=pd/max(pdist,0.0001);
 q.xy+=vec2(pdir.x/1.7778,pdir.y)*repel*repel*0.12;
 signal=clamp(mix(tone,destinationTone,e)+0.18*arc,0.0,1.0);
 gl_Position=vec4(q,1.);
 glyphCenter=(q.xy+1.)*.5*resolution;
 gl_PointSize=ceil(pitch)+2.;
}`;
const fragment=`precision highp float;varying float signal;varying vec2 glyphCenter;uniform float pitch;
void main(){vec2 uv=((gl_FragCoord.xy-glyphCenter)/pitch+.5-.1)/.8;if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))discard;
vec2 cell=floor(uv*5.);float x=cell.x,y=4.-cell.y;bool on=false;
if(signal<.12)on=(y==4.&&x==2.);
else if(signal<.21)on=(x==2.&&(y==1.||y==3.));
else if(signal<.31)on=(y==2.&&x>=1.&&x<=3.);
else if(signal<.42)on=((y==1.||y==3.)&&x>=1.&&x<=3.);
else if(signal<.53)on=((y==2.&&x>=1.&&x<=3.)||(x==2.&&y>=1.&&y<=3.));
else if(signal<.65)on=((y==2.&&x>=1.&&x<=3.)||(x==2.&&y>=1.&&y<=3.)||((x==1.||x==3.)&&(y==1.||y==3.)));
else if(signal<.77)on=(x==1.||x==3.||y==1.||y==3.);
else if(signal<.88)on=(x+y==4.||(x==0.&&y==0.)||(x==4.&&y==4.));
else on=((y==0.&&x>=1.&&x<=3.)||(y==4.&&x>=1.&&x<=4.)||(x==0.&&y>=1.&&y<=3.)||(x==4.&&y>=1.&&y<=2.)||(y==2.&&x>=2.&&x<=3.)||(x==2.&&y==3.));
if(!on)discard;gl_FragColor=vec4(vec3(.35+.65*signal),1.);}`;

function sampleDisplacedXYZ(ax:number,ay:number,az:number,bx:number,by:number,bz:number,p:number,pairIndex:number):[number,number,number]{
 const rawHash=Math.sin(ax*12.9898+ay*78.233+bx*37.719+by*19.137)*43758.5453;
 const h=rawHash-Math.floor(rawHash);
 const localP=Math.max(0,Math.min(1,(p-h*0.30)/0.70));
 const e=localP*localP*(3-2*localP);
 const arc=Math.sin(localP*Math.PI);
 let x=ax*(1-e)+bx*e,y=ay*(1-e)+by*e;
 const z=az*(1-e)+bz*e;
 if(pairIndex===0){
  x+=arc*(0.16*Math.cos(ax*3.5+ay*2)+0.08*Math.sin(localP*Math.PI));
  y+=arc*(0.20*Math.sin(ax*2.7-ay*3.1)+0.06);
 }else if(pairIndex===1){
  x+=arc*0.14*Math.sin(ay*10+localP*Math.PI);
  y+=arc*0.10*Math.cos(ax*6)*(1-0.5*Math.abs(ay));
 }else if(pairIndex===2){
  y=y*(1-arc*0.72)+(y*0.45)*(arc*0.72)+arc*0.05*Math.sin(ax*14);
  x+=arc*0.18*(bx>=ax?1:-1)*(0.5+0.5*Math.cos(ay*8));
 }else if(pairIndex===3){
  y+=arc*(0.24*(0.5+0.5*Math.sin(ax*12))+0.08);
  x+=arc*0.09*Math.sin(ay*9+ax*4);
 }else if(pairIndex===4){
  const side=bx>=0?1:-1;
  x+=arc*(0.22*side+0.06*Math.sin(ay*11));
  y+=arc*0.12*Math.cos(ax*8);
 }else if(pairIndex===5){
  const ang=Math.atan2(by-ay,bx-ax+0.0001)+0.65*Math.sin(ax*7+ay*5);
  x+=arc*0.17*Math.cos(ang);
  y+=arc*0.17*Math.sin(ang);
 }else if(pairIndex===6){
  x=x*(1-arc*0.65)+(x*0.68)*(arc*0.65)+arc*0.07*Math.sin(ay*12);
  y+=arc*0.16*(0.5-Math.abs(ax));
 }else if(pairIndex===7){
  const r=Math.hypot(ax,ay),ang=Math.atan2(ay,ax+0.0001)+arc*1.15;
  x=x*(1-arc*0.38)+Math.cos(ang)*r*(arc*0.38);
  y=y*(1-arc*0.38)+Math.sin(ang)*r*(arc*0.38)+arc*0.08*Math.cos(r*6);
 }else{
  const r=Math.hypot(ax,ay),ang=Math.atan2(ay,ax+0.0001)-arc*1.25;
  x=x*(1-arc*0.42)+Math.cos(ang)*r*(arc*0.42);
  y=y*(1-arc*0.42)+Math.sin(ang)*r*(arc*0.42);
 }
 return [x,y,z];
}

export async function createParticleStage(canvas:HTMLCanvasElement,signal:AbortSignal,onLost:()=>void){
 if(signal.aborted)throw new DOMException('Cancelled','AbortError');
 const source=createSourceEngine(onLost);
 let renderer:THREE.WebGLRenderer;
 try{renderer=new THREE.WebGLRenderer({antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});}catch(error){source.dispose();throw error;}
 renderer.setPixelRatio(1);renderer.setSize(WIDTH,HEIGHT);renderer.setClearColor(0x000000);
 const ctx=canvas.getContext('2d',{alpha:false})!;canvas.width=WIDTH;canvas.height=HEIGHT;
 const scene=new THREE.Scene(),camera=new THREE.Camera(),geometry=new THREE.BufferGeometry();
 const material=new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:{progress:{value:0},pitch:{value:PITCH},resolution:{value:new THREE.Vector2(WIDTH,HEIGHT)},pairIndex:{value:0},pointer:{value:new THREE.Vector2(-10,-10)},pointerLag:{value:new THREE.Vector2(-10,-10)},pointerTime:{value:0}},depthTest:false,depthWrite:false});
 const points=new THREE.Points(geometry,material);points.frustumCulled=false;scene.add(points);
 type Surface={pos:THREE.BufferAttribute;tone:THREE.BufferAttribute;visible:number};
 const cache=new Map<string,Surface>();
 let pair=0,next=1,p=0,phase=0,destPhase=0,replayPhase=.60,disposed=false,mode='scene',a:Surface|undefined,b:Surface|undefined,replaySurface:Surface|undefined,warmTimer:ReturnType<typeof setTimeout>|undefined,lastRender:(()=>void)|undefined,pointerRaf=0;
 const endPhase=(i:number)=>i===8?.60:((i===5?4.5:5)-1.18)/(i===5?4.5:5);
 const startPhase=(i:number)=>i===8?.48:0;
 const phaseAt=(i:number,local:number)=>i===8?.48+Math.min(.12,Math.max(0,local)*.24):startPhase(i)+(Math.min(local,.56)/.56)*(endPhase(i)-startPhase(i));
 // Outro model: the words themselves, sampled from rendered type so the
 // particles form "Let's build something useful." at screen center.
 let outroText:Surface|undefined;
 function textSurface():Surface{
  if(outroText)return outroText;
  const c=document.createElement('canvas');c.width=WIDTH;c.height=HEIGHT;
  const g=c.getContext('2d')!;
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
  g.font='500 208px Display, Arial, sans-serif';
  const lines=["Let's build",'something','useful.'];
  lines.forEach((line,idx)=>g.fillText(line,WIDTH/2,HEIGHT*0.46+(idx-1)*214));
  const data=g.getImageData(0,0,WIDTH,HEIGHT).data;
  const pts:number[]=[];
  for(let y=0;y<HEIGHT;y+=3)for(let x=0;x<WIDTH;x+=3){
   const alpha=data[(y*WIDTH+x)*4+3]!;
   if(alpha>110)pts.push(x,y,alpha);
  }
  const visible=pts.length/3,pos=new Float32Array(COUNT*3),tone=new Float32Array(COUNT);
  // Deterministic shuffle so morph slots spread across every letter.
  const order=Array.from({length:visible},(_,i)=>i);
  let seed=1234567;
  for(let i=visible-1;i>0;i--){seed=(seed*1103515245+12345)%2147483648;const j=seed%(i+1);const t=order[i]!;order[i]=order[j]!;order[j]=t;}
  for(let n=0;n<COUNT;n++){
   const src=order[Math.floor(n*visible/COUNT)]!*3;
   const tp=window.innerWidth>700?6.5:10.5;const qx=Math.round(pts[src]!/tp)*tp,qy=Math.round(pts[src+1]!/tp)*tp;
   pos[n*3]=(qx/WIDTH)*2-1;
   pos[n*3+1]=1-(qy/HEIGHT)*2;
   pos[n*3+2]=0;
   tone[n]=0.55+0.45*(pts[src+2]!/255);
  }
  outroText={pos:new THREE.BufferAttribute(pos,3),tone:new THREE.BufferAttribute(tone,1),visible};
  return outroText;
 }
 function surface(i:number,norm:number){
  if(i===8)return textSurface();
  const key=`${i}:${norm}`;let result=cache.get(key);if(result)return result;
  const raw=source.sample(i,norm),visible=raw.length/4,pos=new Float32Array(COUNT*3),tone=new Float32Array(COUNT);
  for(let n=0;n<COUNT;n++){const j=Math.floor(n*visible/COUNT)*4;pos.set(raw.subarray(j,j+3),n*3);tone[n]=raw[j+3]!;}
  result={pos:new THREE.BufferAttribute(pos,3),tone:new THREE.BufferAttribute(tone,1),visible};cache.set(key,result);return result;
 }
 // Incrementally pre-warm boundary surfaces after initial paint so scroll handoffs never hitch on readPixels.
 const warmQueue:[number,number][]=[];
 for(let i=0;i<9;i++){warmQueue.push([i,endPhase(i)],[i,startPhase(i)],[i,phaseAt(i,.46)]);}
 let lastScrollAt=0;
 addEventListener('scroll',()=>{lastScrollAt=performance.now();},{passive:true,signal});
 function scheduleWarm(){
  if(disposed||signal.aborted||!warmQueue.length)return;
  warmTimer=setTimeout(()=>{
   if(disposed||signal.aborted)return;
   if(performance.now()-lastScrollAt<400){scheduleWarm();return;}
   const item=warmQueue.shift();
   if(item){const [idx,nrm]=item;if(!cache.has(`${idx}:${nrm}`))surface(idx,nrm);}
   scheduleWarm();
  },160);
 }
 warmTimer=setTimeout(scheduleWarm,400);
 function renderScene(index:number,norm:number){
  if(disposed)return;pair=index;next=(index+1)%9;p=0;phase=norm;mode='scene';lastRender=()=>renderScene(index,norm);
  const frame=source.render(index,norm);if(frame)ctx.drawImage(frame,0,0);
  canvas.dataset.scene=IDS[index];canvas.dataset.phase=norm.toFixed(5);canvas.dataset.progress='0';
 }
 function renderAt(index:number,progress:number,to=(index+1)%9,fromPhase=endPhase(index),toPhase=startPhase(to),fromSurface?:Surface){
  if(disposed)return;pair=Math.max(0,Math.min(8,index));next=to;p=Math.max(0,Math.min(1,progress));mode='morph';lastRender=()=>renderAt(index,progress,to,fromPhase,toPhase,fromSurface);
  phase=fromPhase;destPhase=toPhase;a=fromSurface??surface(pair,fromPhase);b=surface(next,toPhase);
  geometry.setAttribute('position',a.pos);geometry.setAttribute('destination',b.pos);geometry.setAttribute('tone',a.tone);geometry.setAttribute('destinationTone',b.tone);
  material.uniforms.progress!.value=p;material.uniforms.pairIndex!.value=pair;renderer.render(scene,camera);ctx.drawImage(renderer.domElement,0,0);
  canvas.dataset.pair=`${pair}-${next}`;canvas.dataset.progress=p.toFixed(5);
 }
 function renderChapter(index:number,local:number){
  const t=Math.max(0,Math.min(1,local));
  // Restore the authored procedural motion before its outgoing handoff.
  if(index===8){renderAt(8,0,8,.48,.48,textSurface());return;}
  // Film clock: procedural scene motion until local .56, then the particle
  // bridge to the next scene completes exactly at the chapter boundary.
  if(t<.56)renderScene(index,phaseAt(index,t));else renderAt(index,(t-.56)/.44);
 }
 const lost=(e:Event)=>{e.preventDefault();onLost();};renderer.domElement.addEventListener('webglcontextlost',lost);
 function dispose(){if(disposed)return;disposed=true;if(warmTimer)clearTimeout(warmTimer);renderer.domElement.removeEventListener('webglcontextlost',lost);source.dispose();geometry.dispose();material.dispose();renderer.dispose();renderer.forceContextLoss();cache.clear();canvas.removeAttribute('data-pair');}
 return{renderAt,renderScene,renderChapter,
 dispose,beginReplay(){
  replayPhase=phase;replaySurface=undefined;
  // Mid-morph click: snapshot the exact displaced particle cloud so the
  // jump morph starts from what is on screen instead of snapping back
  // to the solid source model.
  if(mode==='morph'&&a&&b&&p>0&&p<1){
   const pos=new Float32Array(COUNT*3),tone=new Float32Array(COUNT);
   const pa=a.pos.array as Float32Array,pb=b.pos.array as Float32Array,ta=a.tone.array as Float32Array,tb=b.tone.array as Float32Array;
   for(let n=0;n<COUNT;n++){
    const ax=pa[n*3]!,ay=pa[n*3+1]!,az=pa[n*3+2]!,bx=pb[n*3]!,by=pb[n*3+1]!,bz=pb[n*3+2]!;
    const q=sampleDisplacedXYZ(ax,ay,az,bx,by,bz,p,pair);
    pos[n*3]=q[0];pos[n*3+1]=q[1];pos[n*3+2]=q[2];
    const rawHash=Math.sin(ax*12.9898+ay*78.233+bx*37.719+by*19.137)*43758.5453;
    const h=rawHash-Math.floor(rawHash);
    const localP=Math.max(0,Math.min(1,(p-h*0.30)/0.70));
    const e=localP*localP*(3-2*localP);
    tone[n]=Math.max(0,Math.min(1,ta[n]!*(1-e)+tb[n]!*e+0.18*Math.sin(localP*Math.PI)));
   }
   replaySurface={pos:new THREE.BufferAttribute(pos,3),tone:new THREE.BufferAttribute(tone,1),visible:COUNT};
  }
 },replay(progress:number,from=8,to=0,toLocal=0){renderAt(from,progress,to,replayPhase,phaseAt(to,toLocal),replaySurface);},pointer(x:number,y:number){
  // x/y are normalized viewport coords; -10 parks the cursor offscreen.
  // The lagged pointer trails the real one so characters wobble first
  // and scatter roughly 200-800ms later, each at its own pace.
  const target=material.uniforms.pointer!.value as THREE.Vector2;
  const lag=material.uniforms.pointerLag!.value as THREE.Vector2;
  target.set(x*2-1,1-y*2);
  source.pointer(x,1-y);
  if(x<-5){lag.set(-10,-10);return;}
  if(lag.x<-5)lag.copy(target);
  if(!pointerRaf){
   const step=()=>{
    pointerRaf=0;
    if(disposed||target.x<-5)return;
    lag.lerp(target,0.055);
    material.uniforms.pointerTime!.value=performance.now()/1000;
    lastRender?.();
    pointerRaf=requestAnimationFrame(step);
   };
   pointerRaf=requestAnimationFrame(step);
  }
 },
 audit(){return{...source.audit(),mode,count:COUNT,ids:'index:0..'+(COUNT-1),pair,next,progress:p,phase,destinationPhase:destPhase,grid:'ASCII',pitch:PITCH,rim:2.5,opacity:1,
 visible:[a?.visible,b?.visible],samples:a&&b?[0,Math.floor(COUNT/2),COUNT-1].map(i=>({id:i,xyz:sampleDisplacedXYZ(a!.pos.array[i*3]!,a!.pos.array[i*3+1]!,a!.pos.array[i*3+2]!,b!.pos.array[i*3]!,b!.pos.array[i*3+1]!,b!.pos.array[i*3+2]!,p,pair)})):[],renderer:renderer.info.render};},lose(){source.lose();}};
}
