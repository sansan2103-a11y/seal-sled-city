import {rng} from './surface.mjs'
// Port town. Static details batched by primitive and block. All gameplay obstacles come from map.mjs.
export function town(T,lite,course){
 const {traffic,landmarks,goal,features,obstacles,grade,ground}=course,night=course.theme==="night"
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
  // One batch per 100 m and primitive. Keep distant towers/lighthouses in dedicated landmark batches for lite LOD visibility.
  const mid=Math.floor(d/100)*100+50,id=(landmarkScope?'L-':'')+g.id+'-'+mid
  if(!batches.has(id))batches.set(id,{g,mid,landmark:landmarkScope,arr:[]})
  batches.get(id).arr.push([q.matrix.clone(),color])
 }
 const box=(...a)=>put(b,...a),cyl=(...a)=>put(c,...a),ball=(...a)=>put(sph,...a)
 function line(color,x1,y1,x2,y2,d,w,z=w){
  box(color,(x1+x2)/2,(y1+y2)/2,d,Math.hypot(x2-x1,y2-y1),w,z,0,0,Math.atan2(y2-y1,x2-x1))
 }
 const roof=[0x156471,0xa43a3f,0x305378,0x21504f],walls=[0xb8655b,0x834262,0x387796,0xe8a86d]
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

  if(type==='wall'){
   box(navy,x,y+1,d,6,9,6)
   for(let i=0;i<4;i++)box(i%2?red:cream,x,y+1+i,d-3.04,6,.92,.1)
   box(white,x,y+5.6,d,6.2,.4,6.2)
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

 const light=night?0x79faff:0xffc657,amber=0xffbc4e
 // A stepped spire and a red lattice tower, distinct night silhouettes.
 function spire(x,d,z,n){
  if(!night){
   box(0xfde7da,x,z+5,d,9,18,9)
   for(let k=0;k<4;k++)box(k%2?0x08646d:white,x,z+12+1.6*k,d,10-k,1.64,10-k)
   put(p,0x16716b,x,z+23,d,8,13,8)
   ball(brass,x,z+30,d,1.65,1.65,1.65)
   cyl(navy,x,z+32,d,.39,4,.39)
   box(navy,x,z+32.5,d,2.9,.36,.36)
   cyl(navy,x,z+10,d-4.55,5,.42,5,Math.PI/2)
   cyl(gold,x,z+10,d-4.82,4.4,.25,4.4,Math.PI/2)
   for(let k=0;k<12;k++)box(navy,x+1.8*Math.sin(k*.524),z+10+1.8*Math.cos(k*.524),d-5,.22,.32,.16,0,0,-k*.524)
   line(navy,x,z+10,x+1.2,z+11,d-5,.26);line(navy,x,z+10,x-.83,z+10.39,d-5,.25)
   for(const sign of [-1,1])box(brass,x+sign*1.5,z+4,d-4.6,1.08,5,.25)
   return
  }
  for(let j=0;j<8;j++){
   const w=11-j,y=z+j*5
   for(const sign of [-1,1])for(const a of [-1,1]){
    line(red,x+sign*w,y,x+sign*(w-1),y+5,d+a*3,.84)
    line(j%2?light:amber,x+sign*w,y,x-sign*(w-1),y+5,d+a*3,.3)
   }
   box(red,x,y,d,2*w,.51,7)
  }
  box(navy,x,z+41,d,14,6,10)
  box(amber,x,z+41,d,14.3,2.4,10.3)
  box(white,x,z+44,d,15,.64,11)
  for(let j=0;j<7;j++)cyl(j%2?white:red,x,z+45+j*2,d,3-j*.36,2.1,3-j*.36)
  ball(red,x,z+59,d,1.5,1.5,1.5)
 }
 landmarkScope=true
 for(const [i,d] of landmarks.entries())spire((i%2?1:-1)*52,d,grade(d)-1,i)
 landmarkScope=false
 for(let side of [-1,1])for(let j=0;j<goal/19+2;j++){
  const d=-8+j*19,x=side*49,z=grade(d)
  if(traffic.some(a=>Math.abs(a.d-d)<9)||landmarks.some(t=>Math.abs(t-d)<10))continue
  if(!night&&(!lite||j%2))shop(x,d,z+1,j+(side>0?2:0),true)
  if(!night||j%2===0)tree(side*44,d+6,grade(d+6)-.4,6+rand()*5)
  if(!night&&j%3)continue
  const width=15,tx=side*(night?54:66),h=night?21+rand()*48:14+rand()*13
  const cl=[0x384484,0x28517d,0x34426a,0x574076][j%4]
  box(night?cl:0xb46658,tx,z+h/2-3,d,width,h+6,16)
  box(white,tx,z+h,d,width+.6,.68,16.6)
  box(cl,tx,z+h+1,d,9,2.3,7)
  for(let k=3;k<h-2;k+=lite?6:3.9){
   box(0x1d365d,tx,z+k,d,width+.12,2.5,16.1)
   for(let m=-2;m<=2;m++){
    let col=rand()>.5?light:rand()>.4?amber:0x4973a4
    box(col,tx+m*2.8,z+k,d-8.09,2,1.54,.15)
    if(!lite)box(col,tx-side*7.61,z+k,d+m*3,.18,1.55,2)
   }
  }
  if(night){
   box(j%2?0xe63877:0x00bfa5,tx-side*6.5,z+10,d-8.4,2,14,.6)
   for(let n=0;n<5;n++)box(white,tx-side*6.5,z+6+n*2,d-8.8,1.1,1.05,.11,0,0,n%2?.785:0)
  }
 }
 for(const a of traffic){
  const {d,base:y,tunnel:t}=a
  if(t){
   box(navy,t.x,y-.32,d,t.width,.56,2*(a.l+.32))
   for(const e of [-1,1]){
    const u=t.x+e*(t.width/2-1.6)
    box(navy,u,y-3,d,2,6,7)
    for(let j=0;j<6;j++)box(j%2?navy:brass,u,y-j-.52,d-3.51,2,1,.16)
    for(let j=0;j<6;j++){
     let z=d-8-6*j,x=t.x+e*6.4
     cyl(navy,x,ground(z,x)+.68,z,.19,1.6,.19)
     ball(light,x,ground(z,x)+1.5,z,.7,.7,.7)
    }
   }
   box(light,t.x,y-.29,d-1.9,13,.42,.35)
   for(let k=-1;k<=1;k++)for(let e of [-1,1])box(light,t.x+k*3+e*.47,y-.95,d-1.94,1.3,.22,.24,0,0,e*.58)
  }
  if(a.type==='tram'){
   // 市電専用：2本のレール＋枕木＋踏切警報機（×印）
   for(let k of [-1,1])box(navy,0,y+.075,d+k*.91,95,.08,.19)
   for(let m=-22;m<=22;m++)box(brown,m*2.1,y+.045,d,.38,.05,2.45)
   for(let k of [-1,1]){
    const x=k*43
    cyl(navy,x,y+3.85,d,.32,8,.32)
    box(navy,x,y+6,d,2.6,1.19,.45)
    for(let e of [-1,1])ball(e<0?0xff361f:brass,x+e*.61,y+6,d-.25,.88,.88,.58)
    for(let e of [-1,1])box(cream,x,y+7.8,d,3.6,.36,.27,0,0,e*.78)
   }
  }else{
   // タクシー・除雪車専用：アスファルト車道＋路側帯白線＋中央破線＋3灯式信号機
   const roadW=2*a.l+1.4
   box(0x334152,0,y+.045,d,95,.08,roadW)
   for(let k of [-1,1])box(white,0,y+.09,d+k*(a.l+.42),95,.03,.24)
   for(let m=-9;m<=9;m++)box(brass,m*4.8,y+.092,d,2.4,.03,.22)
   for(let k of [-1,1]){
    const x=k*43
    cyl(navy,x,y+4.1,d,.3,8.5,.3)
    box(navy,x-k*1.6,y+6.8,d,3.5,.28,.28)
    box(navy,x-k*2.4,y+6.3,d,3.1,1.1,.45)
    ball(0x22d198,x-k*2.4-.9,y+6.3,d-.24,.72,.72,.45)
    ball(brass,x-k*2.4,y+6.3,d-.24,.72,.72,.45)
    ball(0xff3b2f,x-k*2.4+.9,y+6.3,d-.24,.72,.72,.45)
   }
  }
 }
 for(let side of [-1,1])for(let d=12;d<goal;d+=18){
  if(traffic.some(a=>Math.abs(a.d-d)<5))continue
  const x=side*43,y=grade(d)
  cyl(navy,x,y+3,d,.25,7,.25)
  box(navy,x-side*.9,y+6.41,d,2,.18,.2)
  cyl(navy,x-side*1.7,y+6,d,.92,.32,.92)
  ball(gold,x-side*1.7,y+5.42,d,.82,1.14,.82)
  box(night?0xd9457e:0xbb3132,x-side*.68,y+3.87,d,1.3,2.34,.17)
  box(white,x-side*.68,y+4.12,d-.11,.68,.68,.1,0,0,.785)
 }
 for(const d of [48,...landmarks.map(x=>x+42)].filter(d=>d<goal-20)){
  const sag=x=>grade(d)+12+.003*x*x
  for(let i=-44;i<44;i+=4){
   line(navy,i,sag(i),i+4,sag(i+4),d,.08)
   ball(i%8?light:amber,i,sag(i)-.46,d,.64,.94,.64)
  }
  for(let e of [-1,1])cyl(navy,e*44,grade(d)+8,d,.36,20,.36)
 }
 landmarkScope=true
 if(!night){
  box(0x2c7999,0,grade(goal)-2,goal+100,500,3,156)
  const y=grade(goal)
  for(let i=0;i<6;i++)cyl(i%2?white:red,15,y+2+4*i,goal+58,9-i*.67,4,9-i*.67)
  cyl(navy,15,y+24,goal+58,8,.67,8);cyl(gold,15,y+26,goal+58,5,4,5)
  put(p,red,15,y+29,goal+58,8,3,8)
  for(let j=0;j<40;j++)box(cream,rand()*160-80,y-.41,goal+33+rand()*75,2+rand()*11,.1,.69)
 }else{
  spire(0,goal+78,grade(goal),0)
  for(let i=-5;i<=5;i++){
   const h=8+Math.abs(i)*2,x=7*i,z=grade(goal)
   box(0x87dfff,x,z+h/2,goal+47,6.7,h,10)
   for(let e of [-1,1])box(white,x+e*1.76,z+h*.66,goal+41.9,1.4,h*.43,.32)
   put(p,light,x,z+h+3,goal+47,8,7,8)
  }
 }
 landmarkScope=false
 // Finish bunting above all possible jumps
 for(const e of [-1,1])box(red,e*44,grade(goal)+9,goal,2.5,19,2)
 for(let i=-22;i<22;i++)for(let j=0;j<2;j++)box((i+j)%2?navy:white,i*2+1,grade(goal)+14+j*2,goal,2,2,.41)
 for(let i=-42;i<42;i++)for(let j=0;j<2;j++)box((i+j)%2?navy:white,i+.5,ground(goal,i+.5)+.09,goal-1+j,1,.1,1)
 for(const f of features)if(f.kind==='jump'){
  for(let i=0;i<3;i++)for(let t of [-1,1]){
   const u=f.x+t*f.w*.45,z=f.d-i*1.42-1
   box(i===1?brass:red,u,ground(z,u)+.13,z,f.w*.97,.16,.67,Math.atan((ground(z+1,u)-ground(z-1,u))*.5),-t*.29)
  }
  for(let t of [-1,1]){
   const x=f.x+t*f.w,y=ground(f.d,x)
   cyl(navy,x,y+.96,f.d,.12,2,.12)
   box(red,x,y+1.74,f.d,.66,.75,.19)
   box(white,x,y+1.73,f.d-.12,.37,.17,.09)
  }
 }
 let instances=0
 for(const {g,mid,landmark,arr} of batches.values()){
   const mesh=new T.InstancedMesh(g,material,arr.length)
   arr.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))})
   mesh.computeBoundingSphere();mesh.userData.mid=mid;mesh.userData.landmark=landmark;group.add(mesh);instances+=arr.length
 }
 return {group,instances,update(v){
   behind.value=-v.d+2.8
   for(const t of course.tunnels)if(v.d>t.d-3.8&&v.d<t.d+8&&Math.abs(v.x-t.x)<t.width/2)behind.value=-(t.d+3.7)
   for(const o of group.children){
     const reach=o.userData.landmark?(lite?360:385):(lite?285:380)
     o.visible=o.userData.mid>v.d-90&&o.userData.mid<v.d+reach
   }
 },dispose(){for(const m of group.children)m.dispose()}}
}
