import {cp,rm,access} from 'node:fs/promises';
await access('.output/public/index.html');
// Keep the existing static artifact contract; no Pages/workflow settings change.
await rm('dist',{recursive:true,force:true});
await cp('.output/public','dist',{recursive:true});
console.log('Nuxt prerendered routes exported to dist/');
