<script setup lang="ts">
defineProps<{slug:string;detail?:boolean}>();
</script>
<template>
 <figure :data-shared="slug" :class="['case-media',slug==='sky-sheet-store'?'project-preview':'secondary-preview',{'detail-media':detail}]">
  <template v-if="slug==='sky-sheet-store'"><img src="/media/sky-sheet-store.jpg" alt="Actual Sky Sheet Store website with search, filters and community music sheets" width="1440" height="1000"/><figcaption><span>Actual product view · December 2026</span><span>Private source</span></figcaption></template>
  <template v-else-if="slug==='fb-messenger-e2ee'"><div class="protocol-art" role="img" aria-label="Conceptual toolkit boundary: caller login, encrypted toolkit operations, persistent DeviceStore, Signal encryption and Noise transport"><p class="eyebrow">Toolkit boundaries / conceptual</p><div class="protocol-node">Caller-provided login <code>loginFca / fcaApi</code></div><span aria-hidden="true">↓</span><div class="protocol-node">E2EE toolkit <small>DeviceStore / Persistent device state</small></div><span aria-hidden="true">↓</span><div class="protocol-pair"><div>Signal<small>Message encryption</small></div><div>Noise<small>Transport</small></div></div></div><figcaption>Conceptual boundary · v0.1.10</figcaption></template>
  <template v-else><img src="/media/sky-auto-piano.jpg" alt="Sky Auto Piano v1.3.14 editor renderer with a sample melody" width="1100" height="800"/><figcaption>Electron v1.3.14 renderer · sample sheet, not a running Windows executable</figcaption></template>
 </figure>
</template>
