<script setup lang="ts">
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {ScrambleTextPlugin} from 'gsap/ScrambleTextPlugin';
const props=defineProps<{slug:string}>();
const root=ref<HTMLElement|null>(null);let cleanup=()=>{};
const stories={
 'sky-sheet-store':{title:'From a sheet to a verified fingerprint.',intro:'A simplified view of content verification. Hashing and music fingerprinting help identify content; encryption is a separate protection concern.',steps:[['01 / CONTENT','Sheet content','Sample melody / C4 · E4 · G4'],['02 / SIGNATURE','Hash + fingerprint','Content signature / symbolic example'],['03 / CHECK','Verification','Compare content signatures']],caption:'Illustrative flow, not a capture of private implementation.',sample:'fingerprint(sheet)'},
 'fb-messenger-e2ee':{title:'Identity, encryption, transport.',intro:'The caller supplies login. Persistent DeviceStore retains cryptographic state. Signal handles message encryption, while Noise handles transport.',steps:[['01 / CALLER','Caller-provided login','loginFca / fcaApi'],['02 / SIGNAL','Message encryption','Identity keys / sessions / prekeys'],['03 / NOISE','Transport','Encrypted channel']],caption:'Conceptual boundaries / sample text. This animation does not perform encryption.',sample:'sample: play C4'},
 'sky-auto-piano':{title:'A score becomes a sequence of actions.',intro:'Playback interprets a sheet over time, then drives keystrokes. The Electron main process, shared utilities and MVVM renderer have separate responsibilities.',steps:[['01 / SHEET','Read the score','Sample melody / C · E · G'],['02 / PLAYBACK','Schedule playback','Adjustable speed / sustained notes'],['03 / OUTPUT','Send keystrokes','Windows application']],caption:'Illustrative timing sequence; key highlights use sample data.',sample:'C     E     G'},
} as const;
const story=computed(()=>stories[props.slug as keyof typeof stories]!);
onMounted(()=>{if(!root.value)return;gsap.registerPlugin(ScrollTrigger,ScrambleTextPlugin);const el=root.value;const mm=gsap.matchMedia();mm.add('(prefers-reduced-motion: no-preference)',()=>{
 const ctx=gsap.context(()=>{
  const path=el.querySelector<SVGPathElement>('[data-flow-trace]')!,length=path.getTotalLength();
  const tl=gsap.timeline({id:`technical-${props.slug}`,scrollTrigger:{trigger:el,start:'top 72%',end:'bottom 55%',scrub:true},defaults:{ease:'none'}});
  tl.addLabel('input',0).fromTo(path,{strokeDasharray:length,strokeDashoffset:length},{strokeDashoffset:0,duration:1},0).fromTo('[data-flow-packet]',{x:0},{x:920,duration:1},0).addLabel('processing',.45).addLabel('output',1);
  if(props.slug==='fb-messenger-e2ee')tl.to('[data-sample]',{duration:.4,scrambleText:{text:'§¶•†‡ÆØÅ',chars:'§¶•†‡ÆØÅ'}},.3);
  if(props.slug==='sky-auto-piano')el.querySelectorAll('[data-key]').forEach((key,i)=>{tl.to(key,{backgroundColor:'#e2e2e2',color:'#101010',duration:.08},.15+i*.25).to(key,{backgroundColor:'#202020',color:'#e2e2e2',duration:.12},.28+i*.25);});
 },el);return()=>ctx.revert();});cleanup=()=>mm.revert();});
onBeforeUnmount(()=>cleanup());
</script>
<template><section ref="root" class="technical-story" aria-labelledby="technical-title">
 <div class="case-section-head"><p class="eyebrow">System notes / 01</p><h2 id="technical-title">{{story.title}}</h2><p>{{story.intro}}</p></div>
 <div class="flow-board"><p class="eyebrow">{{slug==='sky-auto-piano'?'Sample playback sequence':'Conceptual system flow'}}</p>
  <svg class="signal-track" preserveAspectRatio="none" viewBox="0 0 1000 180" aria-hidden="true"><path d="M40 90 H960" stroke="#373737" fill="none"/><path data-flow-trace d="M40 90 H960" stroke="#e2e2e2" fill="none" stroke-width="2"/><rect data-flow-packet x="34" y="84" width="12" height="12" fill="#e2e2e2"/></svg>
  <ol class="flow-steps"><li v-for="step in story.steps" :key="step[0]"><span class="eyebrow">{{step[0]}}</span><h3>{{step[1]}}</h3><p>{{step[2]}}</p></li></ol>
  <div class="sample-output"><span class="eyebrow">Sample data</span><code v-if="slug!=='sky-auto-piano'" data-sample aria-hidden="true">{{story.sample}}</code><div v-else class="sample-keys" aria-label="Sample notes C, E, G"><span v-for="key in ['C','E','G']" :key="key" data-key>{{key}}</span></div><p class="small">{{story.caption}}</p></div>
 </div>
</section></template>
