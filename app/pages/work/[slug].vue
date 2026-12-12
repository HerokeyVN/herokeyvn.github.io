<script setup lang="ts">
import {projects,projectNotes} from '../../../src/data/portfolio';
const route=useRoute();
const project=projects.find(p=>p.slug===route.params.slug);
if(!project)throw createError({statusCode:404,statusMessage:'Project not found'});
const note=projectNotes[project.slug as keyof typeof projectNotes];
const order=['sky-sheet-store','fb-messenger-e2ee','sky-auto-piano'];
const next=projects.find(p=>p.slug===order[(order.indexOf(project.slug)+1)%3])!;
useSeoMeta({title:`${project.name} — Lâm / HerokeyVN`,description:project.description});
useHead({link:[{rel:'canonical',href:`https://herokeyvn.github.io/work/${project.slug}/`}]});
</script>
<template><main id="main-content" class="case-page" :data-page="project!.slug">
 <div class="case-topline"><NuxtLink :to="`/#${project!.slug}`" class="back-link" :data-case-link="project!.slug" data-case-return>← Selected work</NuxtLink><span class="eyebrow">Case notes / 0{{order.indexOf(project!.slug)+1}}</span></div>
 <section class="detail-intro"><p class="eyebrow">{{project!.category}}</p><h1 tabindex="-1" data-case-heading>{{project!.name}}</h1><div class="detail-lede"><p>{{note.summary}}</p><a class="project-link" :href="project!.href">{{project!.linkLabel}} ↗</a></div></section>
 <ProjectVisual :slug="project!.slug" detail/>
 <div class="case-facts"><div><span class="eyebrow">Role</span><p>{{note.role}}</p></div><div><span class="eyebrow">Status</span><p>{{note.status}}</p></div><div><span class="eyebrow">Stack</span><p>{{project!.technologies.join(' / ')}}</p></div></div>
 <TechnicalStory :slug="project!.slug"/>
 <section class="decision-section"><p class="eyebrow">Engineering decision / 02</p><div><h2>A boundary worth keeping.</h2><p>{{note.decision}}</p><p>{{note.detail}}</p><p>{{project!.description}}</p><a v-if="project!.slug==='sky-auto-piano'" class="project-link" href="https://github.com/NullVoid780/SkyAutoPianoCpp">Sky Auto Piano 2 / Native successor ↗</a></div></section>
 <footer class="case-next"><NuxtLink :to="`/#${project!.slug}`" :data-case-link="project!.slug" data-case-return class="back-link">← Back to selected work</NuxtLink><NuxtLink :to="`/work/${next.slug}`" class="next-case"><span class="eyebrow">Next project</span><span>{{next.name}} ↗</span></NuxtLink></footer>
</main></template>
