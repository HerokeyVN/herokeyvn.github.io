import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {ScrambleTextPlugin} from 'gsap/ScrambleTextPlugin';
gsap.registerPlugin(ScrollTrigger,ScrambleTextPlugin);

// Four reading rests, exactly three vertical transitions. No snap/scroll hijack.
export const slideStops={hero:0,'sky-sheet-store':1.85,'fb-messenger-e2ee':3.9,'sky-auto-piano':5.95};
const duration=7;
export function mountSlideshow(root:HTMLElement){
 const deck=root.querySelector<HTMLElement>('[data-slide-deck]')!;
 const panels=[...deck.querySelectorAll<HTMLElement>('[data-slide]')];
 const surfaces=panels.map(p=>p.querySelector<HTMLElement>('.scene-surface')!);
 const edges=panels.map(p=>p.querySelector<HTMLElement>('.transition-edge'));
 const notes=[...deck.querySelectorAll<HTMLDetailsElement>('.project-notes')];
 const originalNotes=notes.map(n=>n.open);
 const originalPanels=panels.map(p=>({inert:p.inert,hidden:p.getAttribute('aria-hidden'),tabindex:p.getAttribute('tabindex')}));
 const title=deck.querySelector<HTMLElement>('[data-project-title="fb-messenger-e2ee"]')!;
 const realTitle='FB-Messenger-E2EE';
 const art=deck.querySelector<HTMLElement>('[data-sculpture]')!;
 let disposed=false,refreshing=false,reading=false,active=-1,scramble:gsap.core.Tween|undefined;
 let scene:ReturnType<typeof import('./sculpture').mountSculpture>|undefined;
 const sculpture={rotation:0,spread:0,lift:0,scale:1};
 let panelHeight=1;
 const rasterPercent=(value:string)=>Math.round(Number.parseFloat(value)*panelHeight/100)*100/panelHeight;
 let timeline:gsap.core.Timeline|undefined,trigger:ScrollTrigger|undefined;
 const restoreTitle=()=>{scramble?.kill();scramble=undefined;title.textContent=realTitle;title.dataset.decode='ready';};
 const activate=(index:number)=>{
  if(index===active)return;
  const focused=document.activeElement;
  const transfer=active>=0&&focused instanceof HTMLElement&&panels[active]!.contains(focused);
  active=index;
  panels.forEach((p,i)=>{p.inert=i!==index;p.setAttribute('aria-hidden',String(i!==index));p.dataset.active=String(i===index);});
  if(transfer)panels[index]!.focus({preventScroll:true});
  deck.dataset.activeSlide=panels[index]!.dataset.slide;
 };
 const update=()=>{
  if(!timeline||disposed||refreshing)return;const t=timeline.time();deck.dataset.slideTime=t.toFixed(4);
  activate(t<1.35?0:t<3.4?1:t<5.45?2:3);
  const isReading=t>=slideStops['fb-messenger-e2ee']-.001&&t<=4.95;
  if(isReading&&!reading){
   restoreTitle();title.dataset.decode='running';title.dataset.decodeVisits=String(Number(title.dataset.decodeVisits||0)+1);
   scramble=gsap.to(title,{duration:.6,scrambleText:{text:realTitle,chars:'§¶•†‡ÆØÅ',speed:.45},onComplete:()=>{title.textContent=realTitle;title.dataset.decode='ready';scramble=undefined;}});
  }else if(!isReading&&reading){restoreTitle();}
  reading=isReading;
  const depth=gsap.utils.clamp(0,1,(t-.2)/1.3);
  Object.assign(sculpture,{rotation:.06*depth,spread:.06*depth,scale:1-.015*depth,lift:-.07*depth});
  if(scene){Object.assign(scene.state,sculpture);if(t<2)scene.draw();}
 };
 const cleanup=()=>{
  if(disposed)return;disposed=true;restoreTitle();trigger?.kill(true);timeline?.revert();scene?.dispose();
  ScrollTrigger.removeEventListener('refreshInit',beforeRefresh);ScrollTrigger.removeEventListener('refresh',afterRefresh);
  document.removeEventListener('click',click);window.removeEventListener('hashchange',hash);window.removeEventListener('popstate',hash);
  deck.classList.remove('is-slideshow');
  panels.forEach((p,i)=>{const old=originalPanels[i]!;p.inert=old.inert;if(old.hidden===null)p.removeAttribute('aria-hidden');else p.setAttribute('aria-hidden',old.hidden);if(old.tabindex===null)p.removeAttribute('tabindex');else p.setAttribute('tabindex',old.tabindex);gsap.set(p,{clearProps:'transform'});delete p.dataset.active;});
  gsap.set(surfaces,{clearProps:'transform'});gsap.set(edges.filter(Boolean),{clearProps:'clipPath'});
  notes.forEach((n,i)=>{n.open=originalNotes[i]!;});
  const image=deck.querySelector<HTMLElement>('.project-preview img');if(image)gsap.set(image,{clearProps:'clipPath'});
  delete deck.dataset.activeSlide;delete deck.dataset.slideTime;delete deck.dataset.slideStart;delete deck.dataset.slideEnd;delete deck.dataset.slideLabels;
 };
 const destination=(fragment:string)=>fragment==='#work'?'sky-sheet-store':fragment==='#top'?'hero':fragment.slice(1);
 const jump=(fragment:string)=>{
  if(!trigger||!timeline||disposed)return false;
  const key=destination(fragment) as keyof typeof slideStops;
  if(!(key in slideStops))return false;
  const y=trigger.start+(slideStops[key]/duration)*(trigger.end-trigger.start);
  window.scrollTo({top:Math.ceil(y),behavior:'instant'});ScrollTrigger.update();return true;
 };
 function click(event:MouseEvent){
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const link=(event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');if(!link)return;
  const fragment=link.getAttribute('href')!;if(!jump(fragment))return;
  event.preventDefault();if(location.hash!==fragment)history.pushState(history.state,'',fragment);
 }
 function hash(){jump(location.hash);}
 function beforeRefresh(){refreshing=true;}
 function afterRefresh(){refreshing=false;update();}
 try{
  ScrollTrigger.addEventListener('refreshInit',beforeRefresh);ScrollTrigger.addEventListener('refresh',afterRefresh);
  notes.forEach(n=>{n.open=false;});deck.classList.add('is-slideshow');panels.forEach(p=>p.tabIndex=-1);
  panelHeight=deck.clientHeight;gsap.set(panels,{yPercent:i=>i===0?0:100});activate(0);
  timeline=gsap.timeline({id:'portfolio-slideshow',defaults:{ease:'none',force3D:false},onUpdate:update});
  timeline.addLabel('hero',0);
  for(const [i,start]of [0.85,2.9,4.95].entries()){
   timeline.fromTo(panels[i+1]!,{yPercent:100},{yPercent:0,duration:1,immediateRender:false,modifiers:{yPercent:rasterPercent}},start);
   timeline.fromTo(surfaces[i]!,{yPercent:0,scale:1},{yPercent:-5,scale:.94,duration:.65,immediateRender:false},start);
   timeline.fromTo(edges[i+1]!,{clipPath:'inset(100% 0% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:.1},start)
    .to(edges[i+1]!,{clipPath:'inset(100% 0% 0% 0%)',duration:.18},start+.82);
  }
  timeline.addLabel('sky-sheet-store',1.85).addLabel('fb-messenger-e2ee',3.9).addLabel('sky-auto-piano',5.95);
  timeline.fromTo(deck.querySelector('.project-preview img'),{clipPath:'polygon(0% 0%, 100% 0%, 100% 8%, 0% 8%)'},{clipPath:'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',duration:.7},1.15);
  timeline.to({hold:0},{hold:1,duration:1.05},5.95);
  trigger=ScrollTrigger.create({id:'portfolio-slideshow',trigger:deck,pin:deck,start:'top 101px',end:()=>`+=${Math.round(deck.clientHeight*4.5)}`,animation:timeline,scrub:true,invalidateOnRefresh:true,onRefreshInit:()=>{panelHeight=deck.clientHeight;},onRefresh:self=>{deck.dataset.slideStart=String(self.start);deck.dataset.slideEnd=String(self.end);deck.dataset.slideLabels=JSON.stringify(Object.fromEntries(Object.entries(slideStops).map(([k,t])=>[k,self.start+t/duration*(self.end-self.start)])));}});
  document.addEventListener('click',click);window.addEventListener('hashchange',hash);window.addEventListener('popstate',hash);
  // The same master clock drives sculpture state; no separate hero ScrollTrigger.
  import('./sculpture').then(({mountSculpture})=>{if(disposed)return;try{scene=mountSculpture(art);update();}catch{art.dataset.renderer='fallback';}}).catch(()=>{art.dataset.renderer='fallback';});
  void document.fonts.ready.then(()=>{if(disposed)return;ScrollTrigger.refresh();requestAnimationFrame(()=>{if(disposed)return;if(!jump(location.hash)&&location.hash){document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'});}update();});});
  update();
 }catch(error){cleanup();throw error;}
 return cleanup;
}
