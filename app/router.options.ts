import type {RouterConfig} from '@nuxt/schema';
export default <RouterConfig>{
 scrollBehavior(to,from,saved){
  if(to.path!==from.path)return saved||{left:0,top:0};
  if(to.hash)return {el:to.hash,top:125,behavior:'instant'};
  return saved||{left:0,top:0};
 },
};
