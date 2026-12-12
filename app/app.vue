<script setup lang="ts">
import { profile } from '~/data/portfolio';
const route=useRoute();
const items=[['Work','work'],['Experience','experience'],['Contact','contact']] as const;
</script>
<template>
 <div class="app-shell">
  <a href="#main-content" class="skip-link">Skip to content</a>
  <header class="site-header"><div class="container header-inner">
   <a v-if="route.path==='/'" class="brand" href="#top">{{ profile.displayName }}</a><NuxtLink v-else class="brand" to="/#top">{{ profile.displayName }}</NuxtLink>
   <nav aria-label="Main navigation"><template v-for="item in items" :key="item[1]"><a v-if="route.path==='/'" :href="`#${item[1]}`" class="nav-roll"><span class="roll-clip"><span class="roll-text" :data-label="item[0]">{{item[0]}}</span></span></a><NuxtLink v-else :to="`/#${item[1]}`" class="nav-roll"><span class="roll-clip"><span class="roll-text" :data-label="item[0]">{{item[0]}}</span></span></NuxtLink></template></nav>
  </div></header>
  <div class="container"><NuxtRouteAnnouncer /><NuxtPage :page-key="route => route.path" /></div>
  <ClientOnly><PrecisionCursor/></ClientOnly>
  <div class="route-curtain" aria-hidden="true" data-route-curtain></div>
 </div>
</template>
