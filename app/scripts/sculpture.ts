import * as THREE from 'three';

/** Same mesh, camera, luminance and Bayer matrix as the approved software poster. */
export function mountSculpture(root: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({alpha:true,antialias:false,premultipliedAlpha:false});
  renderer.setPixelRatio(1); // 3 CSS-pixel cells, independent of device pixel ratio.
  renderer.setClearColor(0,0);
  renderer.domElement.setAttribute('aria-hidden','true');
  // A retained 2D presentation surface avoids Chromium dropping a partially
  // occluded WebGL layer while its ancestor is translated/scaled by scroll.
  // Three.js still renders every pose and the Bayer pass; copy immediately,
  // without readback, encoding, an extra animation loop or a second WebGL context.
  renderer.domElement.hidden=true;
  const output=document.createElement('canvas');output.setAttribute('aria-hidden','true');
  const presentation=output.getContext('2d')!;presentation.imageSmoothingEnabled=false;
  const target=new THREE.WebGLRenderTarget(1,1,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true});
  const scene=new THREE.Scene(),group=new THREE.Group();scene.add(group);
  const cameraVector=new THREE.Vector3(4.2,4.4,6.2).normalize();
  const light=new THREE.Vector3(-4.5,6,4).normalize();
  const half=light.clone().add(cameraVector).normalize();
  const right=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),cameraVector).normalize();
  const up=new THREE.Vector3().crossVectors(cameraVector,right);
  const bounds={minx:Infinity,maxx:-Infinity,miny:Infinity,maxy:-Infinity};
  const geometries:THREE.BufferGeometry[]=[];
  const material=new THREE.ShaderMaterial({
    vertexShader:'attribute float aGray; varying float vGray; void main(){vGray=aGray;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying float vGray; void main(){gl_FragColor=vec4(vec3(vGray),1.0);}',
    side:THREE.DoubleSide,toneMapped:false,
  });
  const meshes:THREE.Mesh[]=[];
  for(let layer=0;layer<3;layer++){
    const vertices:number[]=[],grays:number[]=[],indices:number[]=[];
    const top:number[][]=[],bottom:number[][]=[];const nu=110,nv=38;
    for(let i=0;i<=nu;i++){
      top[i]=[];bottom[i]=[];
      for(let j=0;j<=nv;j++)for(const side of [1,-1]){
        const u=-1+2*i/nu,v=-1+2*j/nv;
        const p=new THREE.Vector3(2.5*u+.25*layer,(layer-1)*1.52+.57*Math.sin(u*2.45)+.12*v*v+side*.085,.86*v+.24*Math.cos(u*2.45));
        const du=new THREE.Vector3(2.5,1.3965*Math.cos(u*2.45),-.588*Math.sin(u*2.45)),dv=new THREE.Vector3(0,.24*v,.86);
        const n=new THREE.Vector3().crossVectors(dv,du).normalize().multiplyScalar(side);
        const lum=Math.min(.98,(.14+.79*Math.max(0,n.dot(light))+.12*Math.pow(Math.max(0,n.dot(half)),16))*(.87+.065*layer));
        const index=vertices.length/3;vertices.push(p.x,p.y,p.z);grays.push(lum);
        (side===1?top:bottom)[i]![j]=index;
        const x=p.dot(right),y=-p.dot(up);bounds.minx=Math.min(bounds.minx,x);bounds.maxx=Math.max(bounds.maxx,x);bounds.miny=Math.min(bounds.miny,y);bounds.maxy=Math.max(bounds.maxy,y);
      }
    }
    const quad=(a:number,b:number,c:number,d:number,gray?:number)=>{
      if(gray===undefined){indices.push(a,b,c,a,c,d);return;}
      const ids=[a,b,c,a,c,d].map(id=>{const next=vertices.length/3;vertices.push(vertices[id*3]!,vertices[id*3+1]!,vertices[id*3+2]!);grays.push(gray);return next;});indices.push(...ids);
    };
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
      quad(top[i]![j]!,top[i+1]![j]!,top[i+1]![j+1]!,top[i]![j+1]!);
      quad(bottom[i]![j]!,bottom[i]![j+1]!,bottom[i+1]![j+1]!,bottom[i+1]![j]!);
    }
    for(let i=0;i<nu;i++){
      quad(top[i]![0]!,bottom[i]![0]!,bottom[i+1]![0]!,top[i+1]![0]!,.26);
      quad(top[i]![nv]!,top[i+1]![nv]!,bottom[i+1]![nv]!,bottom[i]![nv]!,.46);
    }
    for(let j=0;j<nv;j++){
      quad(top[0]![j]!,top[0]![j+1]!,bottom[0]![j+1]!,bottom[0]![j]!,.65);
      quad(top[nu]![j]!,bottom[nu]![j]!,bottom[nu]![j+1]!,top[nu]![j+1]!,.29);
    }
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setAttribute('aGray',new THREE.Float32BufferAttribute(grays,1));geometry.setIndex(indices);geometries.push(geometry);
    const mesh=new THREE.Mesh(geometry,material);meshes.push(mesh);group.add(mesh);
  }
  const camera=new THREE.OrthographicCamera(-4,4,3,-3,.1,100);camera.position.copy(cameraVector).multiplyScalar(20);camera.lookAt(0,0,0);
  const uniforms={image:{value:target.texture},resolution:{value:new THREE.Vector2(720,540)}};
  const postMaterial=new THREE.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,transparent:true,toneMapped:false,
    vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
    fragmentShader:`uniform sampler2D image;uniform vec2 resolution;
      float threshold(ivec2 p){const float b[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);return (b[p.y*4+p.x]+.5)/16.;}
      void main(){vec2 px=vec2(gl_FragCoord.x,resolution.y-gl_FragCoord.y);vec2 cell=floor(px/3.);vec2 center=cell*3.+vec2(1.5);vec4 gray=texture2D(image,vec2(center.x/resolution.x,1.-center.y/resolution.y));if(gray.a<.5){gl_FragColor=vec4(0.);return;}float value=gray.r<threshold(ivec2(mod(cell,4.)))?0.:226./255.;gl_FragColor=vec4(vec3(value),1.);}`,
  });
  const postGeometry=new THREE.PlaneGeometry(2,2),postScene=new THREE.Scene(),postCamera=new THREE.Camera();postScene.add(new THREE.Mesh(postGeometry,postMaterial));
  const state={rotation:0,spread:0,lift:0,scale:1};let disposed=false;
  const draw=()=>{
    if(disposed||document.hidden)return;
    if(renderer.getContext().isContextLost()){root.dataset.renderer='fallback';return;}
    group.rotation.y=state.rotation;group.position.y=state.lift;group.scale.setScalar(state.scale);
    meshes.forEach((m,i)=>{m.position.y=(i-1)*state.spread;});
    renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.clear();renderer.render(postScene,postCamera);
    presentation.clearRect(0,0,output.width,output.height);presentation.drawImage(renderer.domElement,0,0);
    root.dataset.renderer='ready';root.dataset.sceneRotation=state.rotation.toFixed(4);
  };
  const resize=()=>{
    const w=Math.round(root.clientWidth),h=Math.round(root.clientHeight);if(!w||!h)return;
    if(output.width!==w||output.height!==h){output.width=w;output.height=h;presentation.imageSmoothingEnabled=false;}
    renderer.setSize(w,h,false);target.setSize(w,h);uniforms.resolution.value.set(w,h);
    const s=Math.min((w-30)/(bounds.maxx-bounds.minx),(h-34)/(bounds.maxy-bounds.miny));
    const x=(bounds.minx+bounds.maxx)/2,y=-(bounds.miny+bounds.maxy)/2;
    camera.left=x-w/s/2;camera.right=x+w/s/2;camera.top=y+h/s/2;camera.bottom=y-h/s/2;camera.updateProjectionMatrix();draw();
  };
  const lost=(event:Event)=>{event.preventDefault();root.dataset.renderer='fallback';};
  const restored=()=>resize();
  renderer.domElement.addEventListener('webglcontextlost',lost);renderer.domElement.addEventListener('webglcontextrestored',restored);
  root.append(renderer.domElement,output);const observer=new ResizeObserver(resize);observer.observe(root);
  document.addEventListener('visibilitychange',draw);resize();
  return {state,draw,dispose(){if(disposed)return;disposed=true;observer.disconnect();document.removeEventListener('visibilitychange',draw);renderer.domElement.removeEventListener('webglcontextlost',lost);renderer.domElement.removeEventListener('webglcontextrestored',restored);geometries.forEach(g=>g.dispose());material.dispose();target.dispose();postMaterial.dispose();postGeometry.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();output.remove();root.dataset.renderer='poster';delete root.dataset.sceneRotation;}};
}
