import type {RouterConfig} from '@nuxt/schema';
export default <RouterConfig>{
 scrollBehavior(to,from,saved){
  if(to.hash==='#top'||to.hash==='#work')return {el:to.hash,top:96,behavior:'instant'};
  // Chapter deep links land at the settled reading beat (local ~0.46 of the
  // pinned track), not at the track start where copy is still entering.
  if(to.hash)return {el:to.hash,top:-Math.round(window.innerHeight*1.3),behavior:'instant'};
  if(to.path!==from.path)return saved||{left:0,top:0};
  return saved||{left:0,top:0};
 },
};
