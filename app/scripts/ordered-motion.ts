import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {mountSlideshow} from './slideshow';
gsap.registerPlugin(ScrollTrigger);

export function mountOrderedMotion(root:HTMLElement|null=document.querySelector<HTMLElement>('main')){
 if(!root)return()=>{};
 const media=gsap.matchMedia();let disposed=false;
 media.add('(prefers-reduced-motion: no-preference)',()=>{
  const context=gsap.context(()=>{
   gsap.timeline({id:'hero-entrance',defaults:{ease:'power2.out',duration:.65}}).addLabel('identity',0)
    .from('.intro .eyebrow',{y:14,opacity:.15},'identity')
    .from('.intro .title-line',{y:18,opacity:.15,stagger:.1},'identity+=.10')
    .from('.intro .description',{y:12,opacity:.3},'identity+=.25').from('.art',{opacity:.2,duration:.8},'identity+=.15');
   const diagram=root.querySelector('.identity-diagram');
   if(diagram){const lines=diagram.querySelectorAll('.blueprint-line');gsap.timeline({id:'fidt-blueprint-circuit',scrollTrigger:{trigger:diagram,start:'top 80%',once:true}}).addLabel('end-user',0).from(lines[0]!,{scaleY:0,duration:.55,ease:'power1.inOut'},'end-user').addLabel('jwt',.55).from(lines[1]!,{scaleY:0,duration:.55,ease:'power1.inOut'},'jwt').addLabel('admin-api',1.1);}
   gsap.timeline({id:'other-work-cascade',scrollTrigger:{trigger:'.scam-card',start:'top 90%',once:true}}).addLabel('community').from('.scam-card',{y:24,scale:.96,opacity:.25,duration:.5,ease:'power2.out'},'community').addLabel('repositories',.25).from('.repo-groups > div',{y:24,scale:.96,opacity:.25,stagger:.13,duration:.5,ease:'power2.out'},'repositories');
   gsap.timeline({id:'contact',scrollTrigger:{trigger:'.contact',start:'top 95%',once:true}}).addLabel('arrival').from('.contact h2',{y:14,opacity:.35,duration:.5},'arrival');
  },root);
  return()=>context.revert();
 });
 media.add('(min-width:701px) and (prefers-reduced-motion: no-preference)',()=>{
  try{return mountSlideshow(root);}catch{root.dataset.slideshow='fallback';return()=>{delete root.dataset.slideshow;};}
 });
 const refresh=()=>{if(!disposed)ScrollTrigger.refresh();};void document.fonts.ready.then(refresh);
 root.dataset.motion='ready';
 return()=>{if(disposed)return;disposed=true;media.revert();delete root.dataset.motion;};
}
