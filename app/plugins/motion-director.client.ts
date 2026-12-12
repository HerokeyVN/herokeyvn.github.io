import gsap from 'gsap';
import {Flip} from 'gsap/Flip';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(Flip,ScrollTrigger);
/** Persistent bridge survives the actual Nuxt page unmount/mount boundary. */
export default defineNuxtPlugin(nuxt=>{
 const router=useRouter();
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 type Operation={id:number;destination:string;slug:string;returning:boolean;clone:HTMLElement|null;source:HTMLElement|null;target:HTMLElement|null;content:HTMLElement[];tweens:gsap.core.Animation[];timer:ReturnType<typeof setTimeout>|null};
 let current:Operation|null=null,serial=0;
 const curtain=()=>document.querySelector<HTMLElement>('[data-route-curtain]');
 function clear(){
  const op=current;current=null;
  if(op){op.tweens.forEach(t=>t.kill());if(op.timer)clearTimeout(op.timer);op.clone?.remove();gsap.set(op.content,{clearProps:'transform,opacity'});if(op.source)op.source.style.removeProperty('visibility');if(op.target)op.target.style.removeProperty('visibility');}
  const layer=curtain();if(layer)gsap.set(layer,{clearProps:'opacity'});
  document.body.dataset.routeTransition='idle';
 }
 function animate(op:Operation,target:gsap.TweenTarget,vars:gsap.TweenVars){return new Promise<void>(resolve=>{const tween=gsap.to(target,{...vars,onComplete:()=>resolve(),onInterrupt:()=>resolve()});op.tweens.push(tween);});}
 const frame=()=>new Promise<void>(r=>requestAnimationFrame(()=>r()));
 async function destination(op:Operation,page:string){
  const deadline=performance.now()+2200;
  while(current===op&&performance.now()<deadline){
   const main=document.querySelector<HTMLElement>(`main[data-page="${page}"]`);
   if(main&&(page!=='home'||main.dataset.motion==='ready'))return main;
   await frame();
  }
  return null;
 }
 const before=router.beforeEach(async(to,from)=>{
  if(to.path===from.path){clear();return;}
  clear();
  if(reduced.matches)return;
  const slug=String(to.params.slug||from.params.slug||'');
  if(!['sky-sheet-store','fb-messenger-e2ee','sky-auto-piano'].includes(slug))return;
  const source=[...document.querySelectorAll<HTMLElement>(`main [data-shared="${slug}"]`)].find(el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;});
  const rect=source?.getBoundingClientRect();
  const visible=!!(rect&&rect.width>0&&rect.bottom>101&&rect.top<innerHeight);
  const op:Operation={id:++serial,destination:to.fullPath,slug,returning:to.path==='/',source:visible?(source||null):null,clone:null,target:null,content:[...document.querySelectorAll<HTMLElement>('main .detail-intro,main .project-copy')],tweens:[],timer:null};current=op;
  document.body.dataset.routeTransition='outgoing';
  if(source&&rect&&visible){
   const clone=source.cloneNode(true) as HTMLElement;clone.removeAttribute('data-shared');clone.removeAttribute('id');clone.setAttribute('aria-hidden','true');clone.classList.add('shared-bridge');
   clone.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
   clone.querySelectorAll<HTMLElement>('[style]').forEach(n=>n.style.removeProperty('clip-path'));
   gsap.set(clone,{left:rect.left,top:rect.top,width:rect.width,height:rect.height,position:'fixed',margin:0});document.body.append(clone);op.clone=clone;source.style.visibility='hidden';
  }
  // A hard cleanup ceiling also covers interrupted loads and unexpected router errors.
  op.timer=setTimeout(()=>{if(current===op)clear();},4500);
  if(op.content.length)op.tweens.push(gsap.to(op.content,{y:-14,opacity:0,duration:.18,ease:'power2.in'}));
  const layer=curtain();if(layer)await animate(op,layer,{opacity:1,duration:.18,ease:'power2.in'});
 });
 const after=router.afterEach(async(to,_from,failure)=>{
  const op=current;if(!op)return;if(op.destination!==to.fullPath)return;if(failure){clear();return;}
  const main=await destination(op,op.returning?'home':op.slug);if(current!==op)return;if(!main){clear();return;}
  await nextTick();
  if(op.returning){
   const anchor=document.getElementById(op.slug);if(anchor)window.scrollTo({top:Math.max(0,anchor.getBoundingClientRect().top+scrollY+window.innerHeight*1.3),behavior:'instant'});
  }else window.scrollTo({top:0,behavior:'instant'});
  await frame();await frame();if(current!==op)return;
  const target=[...main.querySelectorAll<HTMLElement>(`[data-shared="${op.slug}"]`)].find(el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;})||main.querySelector<HTMLElement>(`[data-shared="${op.slug}"]`);op.target=target;
  if(target){
   await Promise.race([Promise.all([...target.querySelectorAll('img')].map(img=>img.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,600))]);
  }
  if(current!==op)return;
  const rect=target?.getBoundingClientRect(),clone=op.clone;
  document.body.dataset.routeTransition='travelling';
  const layer=curtain();if(layer)op.tweens.push(gsap.to(layer,{opacity:0,duration:.35,delay:.12}));
  if(clone&&target&&rect&&rect.top<innerHeight&&rect.bottom>0){
   target.style.visibility='hidden';const state=Flip.getState(clone);
   gsap.set(clone,{left:rect.left,top:rect.top,width:rect.width,height:rect.height});
   await new Promise<void>(resolve=>{const tween=Flip.from(state,{duration:.72,ease:'power3.inOut',scale:true,onComplete:()=>resolve(),onInterrupt:()=>resolve()});op.tweens.push(tween);});
  }else if(layer)await animate(op,layer,{opacity:0,duration:.25});
  if(current!==op)return;
  const focus=op.returning?document.getElementById(op.slug)?.querySelector<HTMLElement>(`[data-case-link="${op.slug}"]`):main.querySelector<HTMLElement>('[data-case-heading]');
  clear();ScrollTrigger.refresh();await frame();await frame();if(!current&&focus?.isConnected)focus.focus({preventScroll:true});
 });
 const focusReduced=nuxt.hook('page:finish',async()=>{if(!reduced.matches)return;await nextTick();await frame();const heading=document.querySelector<HTMLElement>('main [data-case-heading]');const slug=router.currentRoute.value.hash.slice(1);const returning=router.currentRoute.value.path==='/'?document.getElementById(slug)?.querySelector<HTMLElement>('[data-case-link]'):null;(heading||returning)?.focus({preventScroll:true});});
 const errors=router.onError(()=>clear());
 const resize=()=>clear();window.addEventListener('resize',resize);reduced.addEventListener('change',resize);
 const errorHook=nuxt.hook('app:error',()=>clear());
 const dispose=()=>{clear();before();after();errors();focusReduced();errorHook();window.removeEventListener('resize',resize);reduced.removeEventListener('change',resize);};
 nuxt.vueApp.onUnmount(dispose);
 if(import.meta.hot)import.meta.hot.dispose(dispose);
});
