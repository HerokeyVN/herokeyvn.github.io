import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const dir=path.dirname(fileURLToPath(import.meta.url));
await mkdir(path.join(dir,'art'),{recursive:true});
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const norm=a=>{const n=Math.hypot(...a);return a.map(x=>x/n)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const camera=norm([3.8,3.2,5.4]);
const right=norm(cross([0,1,0],camera));
const up=cross(camera,right);
function project(p){return [dot(p,right),-dot(p,up),dot(p,camera)]}
const light=norm([-4,3,2]);
async function poster(points,name){
 const projected=points.map(({p,...rest})=>({...rest,q:project(p)}));
 const xs=projected.map(d=>d.q[0]),ys=projected.map(d=>d.q[1]);
 const minx=Math.min(...xs),maxx=Math.max(...xs),miny=Math.min(...ys),maxy=Math.max(...ys);
 const scale=Math.min(800/(maxx-minx),650/(maxy-miny));
 const cx=(minx+maxx)/2,cy=(miny+maxy)/2;
 const circles=projected.sort((a,b)=>a.q[2]-b.q[2]).map(d=>{
 const bright=d.light;const mobile=name.endsWith('mobile');
 const r=(d.edge?(mobile?2.8:1.9):(mobile?1.25+1.8*bright:0.7+1.25*bright));
 const base=[190,226,209];
 const color=base.map(v=>Math.round(20+v*bright)).map(v=>Math.min(255,v));
 return `<circle cx="${(450+(d.q[0]-cx)*scale).toFixed(2)}" cy="${(370+(d.q[1]-cy)*scale).toFixed(2)}" r="${r.toFixed(2)}" fill="rgb(${color})"/>`;
 }).join('');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 740"><title>${name.startsWith('a')?'Three offset curved surfaces':'Intersecting orthogonal surfaces'}</title>${circles}</svg>`;
 await writeFile(path.join(dir,'art',name+'.svg'),svg);
 return {name,points:points.length,viewBox:[900,740],projection:'orthographic',camera};
}
// Three open, offset corrugated leaves. Every dot belongs to the u/v surface grid.
function curvedGrid(cols,rows){const leaves=[];
for(let layer=0;layer<3;layer++)for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
 const u=-1+2*i/cols,v=-1+2*j/rows;
 const x=2.5*u+.24*layer;
 const y=(layer-1)*1.28+.52*Math.sin(u*2.5)+.15*v*v;
 const z=v*.77+.27*Math.cos(u*2.5)+layer*.04;
 const du=[2.5,1.3*Math.cos(u*2.5),-.675*Math.sin(u*2.5)];
 const dv=[0,.3*v,.77];
 let n=norm(cross(dv,du));if(dot(n,light)<0)n=n.map(v=>-v);
 const lum=.16+.78*Math.pow(Math.max(0,dot(n,light)),2.4)*(.7+.3*(v+1)/2);
 const edge=j===0||j===rows||i===0||i===cols;
 leaves.push({p:[x,y,z],light:edge?Math.min(1,lum+.2):lum,edge});
}return leaves;}
// A three-axis crossing. Surface intersections occlude dots behind them.
function planeGrid(steps){const planes=[];
for(let axis=0;axis<3;axis++)for(let i=0;i<=steps;i++)for(let j=0;j<=steps;j++){
 const u=-1.65+3.3*i/steps,v=-1.65+3.3*j/steps;
 const coords=[0,1,2].filter(n=>n!==axis);const p=[0,0,0];p[coords[0]]=u;p[coords[1]]=v;
 let visible=true;
 for(let other=0;other<3;other++){
 if(other===axis)continue;
 const t=-p[other]/camera[other];
 const hit=p.map((x,k)=>x+t*camera[k]);
 if(t>.015&&hit.every((x,k)=>k===other||Math.abs(x)<1.65-.005)){visible=false;break;}
 }
 if(!visible)continue;
 const edge=i===0||i===steps||j===0||j===steps;
 const face=[.48,.83,.64][axis];
 const gradient=.75+.25*(u+1.65)/3.3;
 planes.push({p,light:edge?.98:face*gradient,edge});
}return planes;}
const meta=await Promise.all([poster(curvedGrid(90,36),'a'),poster(planeGrid(66),'b'),poster(curvedGrid(58,24),'a-mobile'),poster(planeGrid(42),'b-mobile')]);
await writeFile(path.join(dir,'art/geometry.json'),JSON.stringify(meta,null,2));
console.log(meta);
