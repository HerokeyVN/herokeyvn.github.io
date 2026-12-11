<script setup lang="ts">
import { profile } from '../src/data/portfolio';
const route=useRoute();
const items=[['Work','work'],['Experience','experience'],['Contact','contact']];
</script>
<template>
 <div class="app-shell">
  <a href="#main-content" class="skip-link">Skip to content</a>
  <header class="site-header"><div class="container header-inner">
   <a v-if="route.path==='/'" class="brand" href="#top">{{ profile.displayName }}<small>{{ profile.name }}</small></a><NuxtLink v-else class="brand" to="/#top">{{ profile.displayName }}<small>{{ profile.name }}</small></NuxtLink>
   <nav aria-label="Main navigation"><template v-for="item in items" :key="item[1]"><a v-if="route.path==='/'" :href="`#${item[1]}`">{{item[0]}}</a><NuxtLink v-else :to="`/#${item[1]}`">{{item[0]}}</NuxtLink></template></nav>
  </div></header>
  <div class="container"><NuxtRouteAnnouncer /><NuxtPage :page-key="route => route.path" /></div>
  <div class="route-curtain" aria-hidden="true" data-route-curtain></div>
 </div>
</template>
