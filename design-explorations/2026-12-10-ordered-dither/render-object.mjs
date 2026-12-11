// Deterministic software 3D renderer. No runtime/npm dependencies.
// Geometry -> grayscale z-buffer -> fixed-cell Bayer 4x4 -> two-color poster.
export const BAYER4=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const norm=a=>{const n=Math.hypot(...a);return a.map(x=>x/n)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const camera=norm([4.2,4.4,6.2]),right=norm(cross([0,1,0],camera)),up=cross(camera,right),light=norm([-4.5,6,4]);
export function renderObject(width,height,cell=3){
const projected=[],faces=[];
const nu=110,nv=38;
function vertex(u,v,layer,side){
 const p=[2.5*u+.25*layer,(layer-1)*1.52+.57*Math.sin(u*2.45)+.12*v*v+side*.085,.86*v+.24*Math.cos(u*2.45)];
 const du=[2.5,1.3965*Math.cos(u*2.45),-.588*Math.sin(u*2.45)],dv=[0,.24*v,.86];
 const n=norm(cross(dv,du)).map(x=>x*side);
 const diffuse=Math.max(0,dot(n,light));
 const half=norm(light.map((x,i)=>x+camera[i]));
 const spec=Math.pow(Math.max(0,dot(n,half)),16)*.12;
 const ambient=.14;
 const ao=.87+.065*layer;
 const luminance=Math.min(.98,(ambient+.79*diffuse+spec)*ao);
 return {p,q:[dot(p,right),-dot(p,up),dot(p,camera)],luminance};
}
for(let layer=0;layer<3;layer++){
 const top=[],bottom=[];
 for(let i=0;i<=nu;i++){top[i]=[];bottom[i]=[];for(let j=0;j<=nv;j++){
 const u=-1+2*i/nu,v=-1+2*j/nv;
 top[i][j]=projected.length;projected.push(vertex(u,v,layer,1));
 bottom[i][j]=projected.length;projected.push(vertex(u,v,layer,-1));
 }}
 const quad=(a,b,c,d,shade=null)=>{faces.push({ids:[a,b,c],shade},{ids:[a,c,d],shade})};
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
 quad(top[i][j],top[i+1][j],top[i+1][j+1],top[i][j+1]);
 quad(bottom[i][j],bottom[i][j+1],bottom[i+1][j+1],bottom[i+1][j]);
 }
 for(let i=0;i<nu;i++){
 quad(top[i][0],bottom[i][0],bottom[i+1][0],top[i+1][0],.26);
 quad(top[i][nv],top[i+1][nv],bottom[i+1][nv],bottom[i][nv],.46);
 }
 for(let j=0;j<nv;j++){
 quad(top[0][j],top[0][j+1],bottom[0][j+1],bottom[0][j],.65);
 quad(top[nu][j],bottom[nu][j],bottom[nu][j+1],top[nu][j+1],.29);
 }
}
const xs=projected.map(v=>v.q[0]),ys=projected.map(v=>v.q[1]);
const minx=Math.min(...xs),maxx=Math.max(...xs),miny=Math.min(...ys),maxy=Math.max(...ys);
const scale=Math.min((width-30)/(maxx-minx),(height-34)/(maxy-miny));
const cx=(minx+maxx)/2,cy=(miny+maxy)/2;
for(const v of projected){v.q[0]=width/2+(v.q[0]-cx)*scale;v.q[1]=height/2+(v.q[1]-cy)*scale;}
const zbuffer=new Float32Array(width*height).fill(-Infinity),gray=new Uint8Array(width*height),mask=new Uint8Array(width*height);
for(const {ids,shade} of faces){
 const [a,b,c]=ids.map(i=>projected[i]);
 const [ax,ay,az]=a.q,[bx,by,bz]=b.q,[cx,cy,cz]=c.q;
 const den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(den)<1e-8)continue;
 const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(width-1,Math.ceil(Math.max(ax,bx,cx)));
 const y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(height-1,Math.ceil(Math.max(ay,by,cy)));
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
 const px=x+.5,py=y+.5;
 const wa=((by-cy)*(px-cx)+(cx-bx)*(py-cy))/den;
 const wb=((cy-ay)*(px-cx)+(ax-cx)*(py-cy))/den;const wc=1-wa-wb;
 if(wa<0||wb<0||wc<0)continue;
 const z=wa*az+wb*bz+wc*cz,k=y*width+x;
 if(z<=zbuffer[k])continue;
 zbuffer[k]=z;mask[k]=1;
 gray[k]=Math.round(255*(shade??wa*a.luminance+wb*b.luminance+wc*c.luminance));
 }
}
const grayscale=new Uint8ClampedArray(width*height*4),dither=new Uint8ClampedArray(width*height*4);
for(let k=0;k<gray.length;k++)if(mask[k]){grayscale[k*4]=grayscale[k*4+1]=grayscale[k*4+2]=gray[k];grayscale[k*4+3]=255;}
let inkCells=0,paperCells=0;
for(let gy=0;gy<Math.ceil(height/cell);gy++)for(let gx=0;gx<Math.ceil(width/cell);gx++){
 const sx=Math.min(width-1,gx*cell+Math.floor(cell/2)),sy=Math.min(height-1,gy*cell+Math.floor(cell/2));
 if(!mask[sy*width+sx])continue;
 const threshold=(BAYER4[gy%4][gx%4]+.5)/16*255;
 const ink=gray[sy*width+sx]<threshold;
 if(ink)inkCells++;else paperCells++;
 const value=ink?0:226;
 for(let y=gy*cell;y<Math.min(height,(gy+1)*cell);y++)for(let x=gx*cell;x<Math.min(width,(gx+1)*cell);x++){
 const k=(y*width+x)*4;dither[k]=dither[k+1]=dither[k+2]=value;dither[k+3]=255;
 }
}
return {grayscale,dither,meta:{width,height,cell,thresholdMatrix:BAYER4,palette:{ink:0,background:226},inkCells,paperCells,triangles:faces.length,vertices:projected.length,projection:'orthographic',camera}};
}
