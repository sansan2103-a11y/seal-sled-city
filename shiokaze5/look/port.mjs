import {ground,grade,obstacles,features} from '../core/map.mjs'
import {rng} from './surface.mjs'
// Port town. Static details batched by primitive and block. All gameplay obstacles come from map.mjs.
export function port(T,lite){
 const rand=rng(20270101),group=new T.Group(),batches=new Map(),q=new T.Object3D()
 const b=new T.BoxGeometry(),c=new T.CylinderGeometry(.5,.5,1,10),p=new T.CylinderGeometry(.06,.5,1,lite?6:9),sph=new T.SphereGeometry(.5,lite?6:8,lite?4:5)
 const material=new T.MeshStandardMaterial({roughness:.78})
 const white=0xfffafa,salt=0xd0edff,navy=0x243855,glass=0x325374,red=0xe74836,pine=0x127575,
 brass=0xf4af35,gold=0xffdb7c,brown=0x734031,cream=0xffdfad
 // Objects already behind the player can cross the chase camera on steep descents.
 // Discard their near fragments only in the city material. Never clip the slope or rider.
 const behind={value:3.3}
 material.onBeforeCompile=shader=>{
   shader.uniforms.behind=behind
   shader.vertexShader='varying float harborZ;\n'+shader.vertexShader.replace('#include <project_vertex>', `
   #include <project_vertex>
   harborZ=(modelMatrix*instanceMatrix*vec4(position,1.)).z;
   `)
   shader.fragmentShader='varying float harborZ; uniform float behind;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   if(harborZ>behind)discard;
   `)
 }
 let landmarkScope=false
 function put(g,color,x,y,d,w,h,l,rx=0,ry=0,rz=0){
  q.position.set(x,y,-d);q.scale.set(w,h,l);q.rotation.set(rx,ry,rz);q.updateMatrix()
  // One batch per 100 m and primitive. Landmarks stay in dedicated batches so lite mode keeps distant silhouettes visible.
  const mid=Math.floor(d/100)*100+50,id=(landmarkScope?'L-':'')+g.id+'-'+mid
  if(!batches.has(id))batches.set(id,{g,mid,landmark:landmarkScope,arr:[]})
  batches.get(id).arr.push([q.matrix.clone(),color])
 }
 const box=(...a)=>put(b,...a),cyl=(...a)=>put(c,...a),ball=(...a)=>put(sph,...a)
 function line(color,x1,y1,x2,y2,d,w,z=w){
  box(color,(x1+x2)/2,(y1+y2)/2,d,Math.hypot(x2-x1,y2-y1),w,z,0,0,Math.atan2(y2-y1,x2-x1))
 }
 const roof=[0x156471,0xa43a3f,0x305378,0x21504f],walls=[0xe8ae63,0xe76646,0x3a99a9,0xefd6a8]
 function shop(x,d,y,k,side=false){
  const wall=walls[k%4],trim=roof[k%4],paint=k%2?0xe75235:0x128b92
  const z=d-4.83
  box(wall,x,y+.45,d,8.8,9.3,9.6)
  for(const side of [-1,1]){
   const a=x+side*2.25
   box(trim,a,y+5.72,d,5.14,.39,10.05,0,0,-side*.307)
   box(white,a,y+5.99,d,5.24,.25,10.22,0,0,-side*.307)
   box(trim,x+side*4.22,y+.49,z,.32,9,.3)
   box(navy,x+side*2.54,y+1.83,z,2.63,2.38,.2)
   box(gold,x+side*2.54,y+1.83,z-.13,2.36,2.09,.1)
   box(brown,x+side*2.54,y+1.83,z-.19,.14,2.15,.1)
   box(white,x+side*2.54,y+.66,z-.2,2.87,.2,.55)
   for(const e of [-1,1]) {
    box(navy,x+side*2.12+e*.67,y+4.22,z,1.12,1.32,.27)
    box(k%2?0x9eefff:0xffcb76,x+side*2.12+e*.67,y+4.22,z-.13,.87,1.08,.1)
   }
   box(trim,x+side*4.44,y+2,d,.25,2.7,6.3)
   for(let j=-1;j<=1;j++)box(gold,x+side*4.56,y+2,d+j*2,.15,2.17,1.62)
  }
  box(wall,x,y+5.49,d,5,.89,9.6);box(wall,x,y+6,d,2.8,.59,9.6)
  box(brown,x,y+1,z,1.9,4.35,.25)
  box(0x68b9c4,x,y+1.97,z-.16,1.26,1.53,.14)
  box(trim,x,y+3.45,z,9,.24,.55)
  for(let j=-5;j<=5;j++){
   const col=j%2?cream:paint
   box(col,x+j*.746,y+3.18,z-.46,.75,.17,1.11,.34)
   box(col,x+j*.746,y+2.85,z-.96,.75,.35,.12)
  }
  box(brown,x+2.65,y+6.05,d+2.24,.91,2.83,.94)
  box(cream,x+2.65,y+7.4,d+2.24,1.15,.34,1.15)
  box(white,x+2.65,y+7.66,d+2.24,1.3,.24,1.24)
  if(!side){
   for(const e of [-1,1]){
    ball(red,x+e*1.21,y+2.22,z-1,.61,.87,.61)
    cyl(navy,x+e*1.21,y+2.68,z-1,.32,.24,.32)
   }
   cyl(navy,x,y+5.37,z,.99,.28,.99,Math.PI/2)
   cyl(white,x,y+5.37,z-.18,.77,.14,.77,Math.PI/2)
   box(red,x,y+5.48,z-.28,.1,.29,.12)
  }
 }
 function tree(x,d,y,h){
  cyl(brown,x,y+h*.2,d,1.24,.59*h,1.24)
  for(let j=0;j<4;j++){
   const w=h*(.641-.106*j),a=y+(.37+.157*j)*h
   put(p,j%2?pine:0x095959,x,a,d,w,.424*h,w)
   put(p,white,x,a+h*.064,d,w*.9,.344*h,w*.9)
   if(j===1&&!lite)for(let i=0;i<5;i++)ball(i%2?gold:red,x+Math.sin(i*1.3)*w*.36,a-h*.126,d+Math.cos(i*1.3)*w*.36,.32,.32,.32)
  }
  ball(salt,x,y,d,2.4,.76,2.14)
 }
 let k=0
 for(const {type,x,d,w,l,h} of obstacles){
  const y=ground(d,x)
  if(type==='house')shop(x,d,y,k++)
  if(type==='pine')tree(x,d,y,h)
  if(type==='pier'){
    box(navy,x,grade(466)-4.05,d,w*2,7.34,l*2)
    for(let j=0;j<4;j++)box(j%2?brass:navy,x,grade(466)-2.24-j*.73,d-l,w*2,.72,.12)
  }
  if(type==='bank'){
   ball(0xb1cbea,x,y-.07,d,w*2.07,1.8*h,l*2.13)
   for(const u of [-1,0,1])ball(0xf1f9ff,x+u*1.3,y+.16,d+.25*u,2.22,1.7-.61*Math.abs(u),2.54)
   for(const u of [-1,1]){
    cyl(0x276b9d,x+u*1.87,y+.67,d,.12,1.65,.12);cyl(red,x+u*1.87,y+1.28,d,.14,.35,.14)
   }
  }
  if(type==='crate'){
   box(0xc0753e,x,y+.95,d,w*2,2,l*2)
   for(const e of [-1,1]){
    box(brown,x+e*1.65,y+.96,d,.32,2,2.38)
    box(cream,x,y+.98+e*.88,d,3.87,.18,2.4)
    box(0x94522f,x,y+1,d-l-.015,3.64,.17,.1,0,0,e*.46)
   }
   box(white,x,y+2.06,d,w*2+.1,.22,2*l+.16)
   box(red,x,y+.98,d-l-.16,.83,.83,.12,0,0,.785)
   box(white,x,y+.98,d-l-.25,.63,.17,.1)
  }
 }
 // Outer skyline is beyond the two banks. The middle remains open to steering.
 for(let side of [-1,1])for(let j=0;j<42;j++){
   const d=-12+20*j,x=side*(49+rand()*3),y=grade(d)+2.4
   if(j%3&&(!lite||j%2))shop(x,d,y,j+(side===1?1:0),true)
   tree(45*side,d+8,ground(d+8,44)-.74,7+rand()*3)
   if(j%2===0||d>700)continue
   const hh=28+rand()*48,tx=x*1.47,ty=y-6
   box([0x4684a4,0x5e98ad,0x5387a7][j%3],tx,ty+hh*.5,d,18,hh,24)
   box(salt,tx,ty+hh,d,18.6,1.75,24.6)
   box(0x97c5d3,tx,ty+hh+2,d,12,4,13)
   for(let m=7;m<hh-1;m+=4.7)box(0x9fd8ec,tx,ty+m,d,18.22,1.27,24.25)
   for(const u of [-1,0,1])box(0xbcd6dd,tx+u*7.8,ty+hh*.5,d,1,hh,24.5)
 }
 // A stepped, glazed waterfront skyline seen between the two shopping streets.
 for(const side of [-1,1])for(const [i,d] of [148,189,311,375,489,580,690,788].entries()){
  const x=side*(59+(i%3)*4),y=grade(d)-1,h=17+11*(i%4)
  const facade=[0x478ea9,0x82aab4,0xc27054,0x266485][i%4]
  box(facade,x,y+h*.5,d,13,h,13)
  for(let j=0;j<3;j++){
   box(facade,x,y+h+1.56*j,d,13-2*j,1.8,13-2*j)
   box(white,x,y+h+1.56*j+.84,d,13.5-2*j,.32,13.5-2*j)
  }
  for(let j=4;j<h;j+=3.4)box(i===2?0xffce7c:0xafeaff,x,y+j,d,13.1,1.68,13.1)
  for(const k of [-1,0,1])box(white,x+k*5.85,y+h/2,d,.56,h,13.53)
  cyl(navy,x,y+h+6,d,.22,6,.22)
  box(red,x+1.52,y+h+8,d,3,1.46,.11)
 }
 for(let side of [-1,1])for(let d=9;d<800;d+=21){
   const x=43.1*side,y=ground(d,42)
   cyl(navy,x,y+3.31,d,.26,7.5,.26);cyl(brass,x,y+6.75,d,.37,.32,.37)
   box(navy,x-side*.96,y+7.1,d,2.33,.2,.31)
   ball(gold,x-side*1.76,y+6.51,d,.88,1.12,.88)
   box(d%2?red:pine,x-side*.79,y+4.92,d,1.37,3.14,.12)
   box(white,x-side*.79,y+5.3,d-.09,.77,.77,.08,0,0,.785)
 }
 // Winter fair wheel sits outside the course but silhouettes above the ridge.
 // In lite mode, keep ferris wheel, clock tower, lighthouses, and harbor bridges via simplified LOD in landmark batches.
 landmarkScope=true
 function wheel(x,d,y,r){
  for(const e of [-1,1])line(navy,x,y,x+e*r*.61,y-r*1.35,d+1,1.52)
  const segs=lite?14:28
  const point=(i,rad)=>[x+rad*Math.cos(i*Math.PI*2/segs),y+rad*Math.sin(i*Math.PI*2/segs)]
  for(let i=0;i<segs;i++){
   const a=point(i,r)
   line(red,...a,...point(i+1,r),d,.64)
   if(!lite)line(cream,...point(i,r*.9),...point(i+1,r*.9),d,.4)
   line(white,x,y,...a,d,.29)
   if(!(i%2)){
    box([red,brass,pine,glass][(i/2)%4],a[0],a[1]-1.5,d-1,3.71,3.2,3.15)
    if(!lite){
     box(white,a[0],a[1]+.24,d-1,4.05,.47,3.45)
     box(0x83d4ff,a[0],a[1]-1.23,d-2.65,2.64,1.51,.19)
    }
   }
  }
  cyl(red,x,y,d,5,4,5,Math.PI/2);if(!lite)cyl(gold,x,y,d-2,3.5,.43,3.5,Math.PI/2)
 }
 wheel(-54,242,grade(242)+36,29);wheel(58,657,grade(657)+43,30)
 function tower(x,d,y,lamp){
  if(lamp){
   const bands=lite?4:6,bh=36/bands
   for(let j=0;j<bands;j++)cyl(j%2?red:white,x,y+j*bh,d,11-j*(6/bands),bh+.08,11-j*(6/bands))
   cyl(navy,x,y+33,d,11,1.42,11);cyl(gold,x,y+36,d,7,5,7)
   put(p,red,x,y+40,d,11,5,11)
  }else{
   box(0xb64a32,x,y+14,d,12,38,13)
   if(!lite){
    for(const j of [5,20,32])box(cream,x,y+j,d,13,1.1,14)
    for(let i=-1;i<=1;i++)box(glass,x+i*3.23,y+13,d-6.6,1.83,11,.47)
   }
   cyl(navy,x,y+26,d-6.6,9,1,9,Math.PI/2)
   cyl(cream,x,y+26,d-7.12,7.72,.5,7.72,Math.PI/2)
   line(navy,x,y+26,x+2.6,y+27,d-7.54,.52)
   line(navy,x,y+26,x-1.4,y+28.6,d-7.54,.44)
   put(p,pine,x,y+38,d,18,12,18)
  }
  cyl(brass,x,y+45,d,.42,9,.42);box(red,x+2.45,y+48,d,5,2.77,.23)
 }
 tower(50,252,grade(252)+5,false);tower(-54,546,grade(546),false)
 tower(-24,866,grade(800)+4,true);tower(62,735,grade(735)+5,true)
 // Elevated cable bridge, sightlines remain clear at speed.
 for(const d of [283,650]){
  const h=grade(d)+21
  box(navy,0,h,d,149,1.8,6);if(!lite)box(cream,0,h+1,d,149,.5,6.2)
  for(const side of [-1,1]){
   box(0xcd4534,side*48,h+7,d,4,66,5)
   box(white,side*48,h+37,d,4.3,2,5.5)
  }
  const high=x=>h+3+31*(x/48)**2,step=lite?12:6
  for(let i=-48;i<48;i+=step){
   line(red,i,high(i),i+step,high(i+step),d,.82)
   box(cream,i,h+(high(i)-h)/2,d,.42,high(i)-h,.42)
  }
 }
 landmarkScope=false
 // Distant snowy mountains and the bay.
 for(let j=0;j<23;j++){
  const x=-345+j*31,y=rand()*113+32,d=975+rand()*60
  put(p,0x568cb1,x,-75+y*.44,d,163,y*1.35,175)
  put(p,white,x,-75+y*.96,d,51,y*.39,54)
 }
 box(0x2ca4ca,0,grade(800)-4,925,650,5,249)
 // Finish bunting above all possible jumps
 for(const e of [-1,1])box(red,e*44,grade(800)+9,800,2.5,19,2)
 for(let i=-22;i<22;i++)for(let j=0;j<2;j++)box((i+j)%2?navy:white,i*2+1,grade(800)+14+j*2,800,2,2,.41)
 for(let i=-42;i<42;i++)for(let j=0;j<2;j++)box((i+j)%2?navy:white,i+.5,ground(800,i+.5)+.09,799+j,1,.1,1)
 // Underpass detour arrow signs placed along clear sightlines (never hidden behind pines/houses).
 for(const [x,d,side] of [
  [-22,346,-1],[20,348,1],
  [-21,381,-1],[22,390,1],
  [-34,426,-1],[34,426,1]
 ]){
   const y=ground(d,x)
   cyl(navy,x,y+2.15,d,.14,4.3,.14)
   box(brass,x,y+3.95,d,2.4,1.48,.19)
   box(navy,x,y+3.95,d-.12,1.38,.25,.08)
   for(let t of [-1,1])box(navy,x+side*.44,y+3.95+t*.27,d-.13,.85,.25,.09,0,0,-side*t*.81)
 }
 for(const f of features)if(f.kind==='jump'){
  for(let i=0;i<3;i++)for(let t of [-1,1]){
   const u=f.x+t*f.w*.45,z=f.d-i*1.42-1
   box(i===1?brass:red,u,ground(z,u)+.13,z,f.w*.97,.16,.67,Math.atan((ground(z+1,u)-ground(z-1,u))*.5),-t*.29)
  }
  for(let t of [-1,1]){
   let x=f.x+t*f.w
   // Keep jump marker post visually clear of adjacent house wall at (-5, 626) without altering ramp hitbox.
   if(f.d===630&&t===1)x=-10.1
   const y=ground(f.d,x)
   cyl(navy,x,y+.96,f.d,.12,2,.12)
   box(red,x,y+1.74,f.d,.66,.75,.19)
   box(white,x,y+1.73,f.d-.12,.37,.17,.09)
  }
 }
 let instances=0
 // Strings of wind pennants. Height determined above the banks, no gameplay obstruction.
 for(const d of [77,338,520,709]){
  const z=grade(d)
  const sag=x=>z+14.2+3.4*(x/44)**2
  for(const side of [-1,1])cyl(navy,side*44,z+9,d,.4,18,.4)
  for(let i=-44;i<44;i+=4){
    line(0x886a56,i,sag(i),i+4,sag(i+4),d,.075)
    const col=[red,gold,0x16999b,white][(i+44)/4%4]
    box(col,i+2,sag(i+2)-.64,d,1.42,1.25,.09,0,0,i/151)
    box(col,i+2,sag(i+2)-1.2,d,1.02,1.02,.09,0,0,.785)
  }
 }
 // Harbour island, signal buoys, pier and moored passenger steamer.
 const sea=grade(800)-1.5
 cyl(0x687e95,-24,sea+.45,866,25,1.74,25);cyl(white,-24,sea+1.5,866,24,.7,24)
 for(let i=-7;i<=7;i++){
   const x=i*11
   box(white,x,sea+.02,850+rand()*10,rand()*7,.05,.85)
   if(i%2)ball(red,x,sea+.24,842,1.71,2,1.71)
 }
 box(navy,14,sea+1.22,877,37,3.8,9.3)
 box(red,14,sea+2.6,877,37.31,.62,9.62)
 for(let j=0;j<2;j++){
   box(white,14,sea+4.5+j*2.9,877,31-6*j,3,8.9)
   for(let i=-5+j;i<=5-j;i++)box(glass,14+i*2.6,sea+4.6+j*2.9,872.4,1.72,1.44,.34)
 }
 for(let i of [7,18]){
  cyl(red,i,sea+11,877,3.61,5.91,3.61)
  cyl(navy,i,sea+13.1,877,3.75,1.9,3.75)
 }
 for(const {g,mid,landmark,arr} of batches.values()){
   const mesh=new T.InstancedMesh(g,material,arr.length)
   arr.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))})
   mesh.computeBoundingSphere();mesh.userData.mid=mid;mesh.userData.landmark=landmark;group.add(mesh);instances+=arr.length
 }
 return {group,instances,update(v){
   behind.value=-v.d+2.8
   for(const o of group.children){
     const reach=o.userData.landmark?(lite?355:365):(lite?245:334)
     o.visible=o.userData.mid>v.d-90&&o.userData.mid<v.d+reach
   }
 },dispose(){for(const m of group.children)m.dispose()}}
}
