<script setup lang="ts">
import {NuxtLink} from '#components';
defineOptions({inheritAttrs:false});
defineProps<{href:string;kicker?:string;internal?:boolean}>();
const slots=useSlots();
const label=computed(()=>{const v=slots.default?.()[0]?.children;return typeof v==='string'?v.trim():'';});
const el=ref<HTMLElement|null>(null),size=ref('');let observer:ResizeObserver|undefined;
onMounted(()=>{observer=new ResizeObserver(()=>{if(el.value){const r=el.value.getBoundingClientRect();size.value=`${Math.round(r.width)} × ${Math.round(r.height)}`;}});if(el.value)observer.observe(el.value);});onBeforeUnmount(()=>observer?.disconnect());
</script>
<template><span ref="el" class="inspector-wrap"><component :is="internal?NuxtLink:'a'" :to="internal?href:undefined" :href="!internal?href:undefined" class="inspector-link" v-bind="$attrs"><span class="link-kicker">{{kicker||'WORK'}}</span><span class="link-text"><span class="roll-clip"><span class="roll-text" :data-label="label"><slot/></span></span></span><span class="link-arrow" aria-hidden="true">↗</span><i v-for="corner in ['tl','tr','bl','br']" :key="corner" :class="['corner',corner]" aria-hidden="true"/><span class="link-size" aria-hidden="true">{{size}}</span></component></span></template>
