<script setup lang="ts">
import {profile,projects,projectNotes,experience,otherWork,skills} from '../../src/data/portfolio';
const selected=['sky-sheet-store','fb-messenger-e2ee','sky-auto-piano'].map(slug=>projects.find(p=>p.slug===slug)!);
const noteFor=(slug:string)=>projectNotes[slug as keyof typeof projectNotes];
const home=ref<HTMLElement|null>(null);
let cleanup=()=>{};let dead=false;
onMounted(async()=>{const {mountOrderedMotion}=await import('../../src/scripts/ordered-motion');if(!dead)cleanup=mountOrderedMotion(home.value);});
onBeforeUnmount(()=>{dead=true;cleanup();});
useSeoMeta({title:'Lâm — Backend Developer · HerokeyVN'});
useHead({link:[{rel:'canonical',href:'https://herokeyvn.github.io/'}]});
</script>
<template><main ref="home" id="main-content" data-page="home">
 <div class="slide-deck" data-slide-deck><div class="slide-stage" data-slide-stage>
  <div class="slide-panel hero-panel" data-slide="hero"><div class="scene-surface">
   <section class="hero a-hero" id="top" aria-labelledby="hero-title"><div class="intro"><p class="eyebrow">{{profile.displayName}} / {{profile.name}}</p><h1 id="hero-title" aria-label="Lâm — Backend Developer"><span class="title-line">Backend</span><span class="title-line">Developer.</span></h1><p class="description">I build identity systems, messaging tools, and community products.</p><a class="cta" href="#work">View work <span aria-hidden="true">↘</span></a></div><figure class="art" data-sculpture aria-hidden="true"><picture><source media="(max-width:700px)" srcset="/media/ordered/mobile-dither.png"/><img src="/media/ordered/desktop-dither.png" alt="" width="720" height="540" fetchpriority="high"/></picture></figure></section>
   <div class="hero-foot"><span>{{profile.location}}</span><span>Node.js / TypeScript / Identity</span></div>
  </div></div>
  <section class="work" id="work" aria-labelledby="work-title">
   <article v-for="(project,i) in selected" :key="project.slug" :class="['slide-panel','project-panel',i===0?'lead-panel':'secondary-project']" :id="project.slug" :data-slide="project.slug" :data-project="project.slug">
    <div class="transition-edge" aria-hidden="true"></div><div class="scene-surface">
     <div v-if="i===0" class="work-head"><h2 id="work-title">Selected Work</h2><p>Systems built for people.</p></div><p v-else class="slide-heading eyebrow">Selected Work <span>0{{i+1}} / 03</span></p>
     <div :class="i===0?'first-project':'secondary-project-body'">
      <div class="project-copy"><p class="eyebrow">{{project.category}}</p><h3 :aria-label="project.name" :data-project-title="project.slug">{{project.name}}</h3><p>{{noteFor(project.slug).summary}}</p><p class="stack">{{project.technologies.slice(0,4).join(' / ')}}</p>
       <div class="project-actions"><NuxtLink class="case-link cta" :to="`/work/${project.slug}`" :data-case-link="project.slug">Explore project <span aria-hidden="true">↗</span></NuxtLink><a class="project-link" :href="project.href">{{project.linkLabel}} ↗</a></div>
      </div>
      <ProjectVisual :slug="project.slug"/>
     </div>
     <div v-if="i===0" class="review-end" data-review-end></div>
     <details class="project-notes" open><summary>Engineering notes</summary><div class="case-details"><div><p class="eyebrow">{{noteFor(project.slug).role}}</p><h4>A decision behind the interface</h4><p>{{noteFor(project.slug).decision}}</p></div><div><p>{{noteFor(project.slug).detail}}</p><p class="small">{{noteFor(project.slug).status}}</p><a v-if="i===2" class="project-link" href="https://github.com/NullVoid780/SkyAutoPianoCpp">Sky Auto Piano 2 / Native successor ↗</a></div></div></details>
    </div>
   </article>
  </section>
 </div></div>
 <section id="experience" class="experience" aria-labelledby="experience-title"><div class="section-heading"><p class="eyebrow">Professional experience</p><h2 id="experience-title">Identity is the foundation.</h2></div><div class="experience-grid"><div><h3>{{experience.company}}</h3><p class="role-title">{{experience.role}}</p><p class="small">{{experience.duration}}</p><ol class="career"><li v-for="item in experience.progression" :key="item">{{item}}</li></ol><ul class="responsibilities"><li v-for="item in experience.responsibilities" :key="item">{{item}}</li></ul></div><div class="identity-diagram"><p class="eyebrow">A simplified authorization boundary</p><ol><li><span class="blueprint-line" aria-hidden="true"></span><h4>Application backend</h4><p>Authenticates and authorizes the end user before allowing an admin action.</p><small>End-user responsibility</small></li><li><span class="blueprint-line" aria-hidden="true"></span><h4>Identity Server</h4><p>The backend uses registered application credentials to obtain a JWT.</p><code>{ admin_access: true }</code></li><li><span class="blueprint-line" aria-hidden="true"></span><h4>Admin API</h4><p>Validates the JWT and checks application / service-level authorization.</p><small>Service responsibility</small></li></ol><p class="small">Public, simplified flow. The integrating backend owns end-user permission checks.</p></div></div><div class="stack-strip"><p class="eyebrow">Tools I work with</p><p>{{skills.slice(0,4).flatMap(s=>s.items).filter((s,i,a)=>a.indexOf(s)===i).join(' / ')}}</p></div></section>
 <section id="other-work" class="other-work" aria-labelledby="other-title"><div class="section-heading"><p class="eyebrow">Other Work</p><h2 id="other-title">More explorations.</h2></div><article class="scam-card" data-project="skycheckscam"><div><h3>SkyCheckScam</h3><p>A community resource for checking scam reports in Sky: Children of the Light.</p><a class="project-link" href="https://skycheckscam.com/">Visit site ↗</a></div><div class="report-demo"><p class="eyebrow">Example journey / Sample data</p><code>demo-player-01</code><ol><li>Look up an identifier</li><li>Review community reports</li><li>Submit a report with supporting evidence</li></ol><p class="small">A report is a reason to verify further, not a fraud determination.</p></div></article><div class="repo-groups"><div v-for="group in otherWork" :key="group.group"><h3 class="eyebrow">{{group.group}}</h3><ul><li v-for="item in group.items" :key="item.name" :data-project="item.name"><a :href="item.href"><span>{{item.name}}<small>{{item.note}}</small></span><span aria-hidden="true">↗</span></a></li></ul></div></div></section>
 <section id="contact" class="contact" aria-labelledby="contact-title"><p class="eyebrow">Get in touch</p><h2 id="contact-title">Start a conversation.</h2><div class="contact-actions"><a :href="`mailto:${profile.email}`">{{profile.email}} ↗</a><a :href="profile.github">Find me on GitHub ↗</a></div><footer><span>© {{new Date().getFullYear()}} {{profile.displayName}} / {{profile.name}}</span><a href="#top">Back to top ↑</a></footer></section>
</main></template>
