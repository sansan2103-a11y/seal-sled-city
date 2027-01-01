// Original toy fair. +Z is toward the arriving rider. Static assemblies use one draw each.
import {combine} from './batch.mjs'
const night=0x191837,plum=0x512358,aqua=0x25dad7,red=0xed3f67,pink=0xff6f9a,
 cream=0xffebc0,white=0xfffafa,gold=0xffb52e,lemon=0xffed86,teal=0x116080,
 blue=0x3b5ee0,violet=0x8246bd,wood=0x74394c,smoke=0x413764,mint=0x83ffc6
const tau=2*Math.PI
function builder(T,lite){
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,lite?8:14),cone=new T.CylinderGeometry(.018,.5,1,12)
 const ball=new T.SphereGeometry(.5,lite?7:12,lite?5:8),bead=new T.OctahedronGeometry(.5)
 const cache=new Map(),source=new Set()
 function assembly(){
  const root=new T.Group()
  function put(g,c,x,y,z,w,h,l,rz=0,rx=0,ry=0){
   if(!cache.has(c))cache.set(c,new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:[lemon,cream,aqua,mint,pink].includes(c)?1.7:0}))
   const o=new T.Mesh(g,cache.get(c));o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(w,h,l);root.add(o);return o
  }
  const box=(...a)=>put(cube,...a),round=(...a)=>put(cyl,...a),peak=(...a)=>put(cone,...a),orb=(...a)=>put(ball,...a)
  function dot(c,x,y,z,s=.31){put(bead,c,x,y,z,s,s,s)}
  function beam(c,x,y,z,u,v,w,r=.27){
   const vec=new T.Vector3(u-x,v-y,w-z)
   box(c,(x+u)/2,(y+v)/2,(z+w)/2,r,vec.length(),r).quaternion.setFromUnitVectors(new T.Vector3(0,1,0),vec.normalize())
  }
  function star(c,x,y,z,s){
   const path=new T.Shape()
   for(let i=0;i<10;i++){
    const a=tau*i/10+Math.PI/2,r=i%2?s*.47:s
    path[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a))
   }
   path.closePath()
   put(new T.ShapeGeometry(path),c,x,y,z,1,1,1)
  }
  function ring(c,x,y,z,r,t){put(new T.TorusGeometry(r,t,6,lite?32:56),c,x,y,z,1,1,1)}
  function bake(){
   for(const a of combine(T,root))source.add(a)
   const m=root.children[0]
   m.geometry.computeBoundingSphere()
   return m
  }
  return {box,round,peak,orb,dot,star,beam,ring,bake}
 }
 return {assembly,release(){for(const o of source)o.dispose()}}
}
const glyphs={L:'100100100100111',U:'101101101101111',N:'1000111001101011001110001',A:'010101111101101',G:'111100101101111',O:'111101101101111',B:'110101110101110',H:'101101111101101',S:'111100111001111',T:'111010010010010'}
function sign(a,str,y,z,s,c){
 const width=Array.from(str).reduce((n,ch)=>n+glyphs[ch].length/5+1,0)-1
 let x=-width/2+.5
 a.box(night,0,y,z-.5,(width+2)*s,6.9*s,.8)
 for(const ch of str){
  const g=glyphs[ch],w=g.length/5
  for(let i=0;i<g.length;i++)if(g[i]==='1')a.box(c,(x+i%w)*s,y+(2-Math.floor(i/w))*s,z,.88*s,.88*s,.32)
  x+=w+1
 }
 for(const j of [-1,1])a.box(gold,0,y+3.37*s*j,z,(width+2)*s,.18,.28)
}
function ghost(a,x,y,z,s){
 a.orb(0xd8edff,x,y+.44*s,z,3.68*s,3.24*s,2.12*s)
 a.round(0xd8edff,x,y-.33*s,z,3.61*s,1.62*s,2.08*s)
 for(let i=-2;i<=2;i++)a.orb(0xc8d9ff,x+i*.68*s,y-1.05*s,z,.88*s,.85*s,1.15*s)
 for(const j of [-1,1]){
  a.orb(0xd8edff,x+j*1.81*s,y+.1*s,z,1.5*s,.77*s,.81*s,j*.58)
  a.orb(night,x+j*.64*s,y+.61*s,z+.96*s,.47*s,.78*s,.24*s)
  a.orb(pink,x+j*1.06*s,y+.07*s,z+.86*s,.5*s,.21*s,.19*s)
 }
 a.orb(plum,x,y-.12*s,z+1.04*s,.47*s,.59*s,.19*s)
}
function horse(a,x,y,z,s){
 a.orb(cream,x,y,z,3.7*s,1.54*s,1.4*s)
 a.orb(cream,x+1.28*s,y+1.27*s,z,1.17*s,2.65*s,1.05*s,-.42)
 a.orb(white,x+2.06*s,y+2.15*s,z,2.07*s,1.09*s,1.18*s,-.4)
 a.orb(red,x-.25*s,y+.51*s,z,1.8*s,.69*s,1.55*s)
 a.peak(gold,x+2.1*s,y+3*s,z,.41*s,1.43*s,.41*s,-.41)
 a.orb(pink,x-2*s,y+.1*s,z,1.87*s,.74*s,.7*s,.61)
 for(const j of [-1,1]){
  a.orb(night,x+2*s,y+2.35*s,z+j*.55*s,.2*s,.23*s,.22*s)
  for(const i of [-1,1])a.box(cream,x+i*1.12*s,y-.87*s,z+j*.37*s,.31*s,1.8*s,.33*s,i*.72)
 }
}
export function fair(T,lite,c,reduced){
 const {assembly,release}=builder(T,lite),group=new T.Group(),pieces=[],anim=[]
 const place=(o,x,d,h,range=0,near=4)=>{
  o.position.set(x,c.ground(d,x)+h,-d);group.add(o);pieces.push({o,d,range,near});return o
 }
 // Neon edge chevrons light the actual openings. The last arch marks the measured finish.
 const end=assembly()
 for(const j of [-1,1]){
  end.round(blue,j*12,8,0,1.67,18,1.67)
  end.round(gold,j*12,15,0,2.4,2,2.4)
  end.star(lemon,12*j,17,0,2.8)
  for(let n=0;n<4;n++)end.orb([pink,aqua,lemon,red][n],j*(16+n*2),10+n*1.4,0,3,3.8,3)
 }
 for(let i=-12;i<12;i++)for(const j of [0,1,2])end.box((i+j)%2===0?white:night,i+.5,j+10,0,1,1,.4)
 sign(end,'GOAL',14.5,.54,1,lemon)
 place(end.bake(),0,1880,0,0,12)
 for(let i=0;i<4;i++){
  const stripe=assembly()
  for(let j=-16;j<16;j++)stripe.box((j+i)%2===0?white:night,j+.5,0,0,1,.045,1)
  place(stripe.bake(),0,1876+i,.045)
 }
 for(const d of [71,235,327,429,520,623,709,774,850,923,1005,1099,1199,1304,1419,1511,1755,1851]){
  const row=c.obstacles.filter(b=>b.d===d+1)
  const a=assembly()
  for(let i=1;i<row.length;i++){
   const m=row[i-1].x+row[i-1].w,n=row[i].x-row[i].w
   if(n<=m)continue
   for(const x of [m,n]){
    const j=x===m?1:-1
    for(const k of [-1,1]){
     a.beam(mint,x-1.65*j,3.12+k*.73,0,x-.92*j,3.12,0,.27)
     a.beam(mint,x-2.38*j,3.12+k*.73,0,x-1.65*j,3.12,0,.27)
    }
   }
  }
  place(a.bake(),0,d-2,0)
 }
 function wheel(d){
  const a=assembly(),r=29
  for(const j of [-1,1]){
   a.beam(teal,j*22,8,-2,0,43,-2,2.85)
   a.beam(lemon,j*22,8,-.5,0,43,-.5,.46)
  }
  place(a.bake(),0,d,0,28)
  const rotor=assembly()
  rotor.ring(red,0,0,0,r,1);rotor.ring(lemon,0,0,1,r,.38);rotor.ring(aqua,0,0,0,24,.48)
  for(let i=0;i<16;i++){
   const rad=i*tau/16,X=Math.cos(rad),Y=Math.sin(rad)
   rotor.beam(i%2?pink:aqua,0,0,0,X*r,Y*r,0,.56)
   rotor.beam(cream,9*X,9*Y,0,24*Math.cos(rad+.3927),24*Math.sin(rad+.3927),0,.2)
  }
  for(let i=0;i<80;i++)rotor.dot(lemon,29*Math.cos(i*tau/80),29*Math.sin(i*tau/80),1.2,.76)
  rotor.orb(red,0,0,.85,11,11,1.5);rotor.star(lemon,0,0,1.8,4.6)
  const spin=place(rotor.bake(),0,d,43,28)
  const cars=[]
  for(let i=0;i<16;i++){
   const a=assembly(),col=[red,aqua,blue,gold][i%4]
   a.box(col,0,-.87,0,4.15,1.65,3.75);a.box(cream,0,1.23,0,4.3,.55,3.91)
   a.box(night,0,.42,0,3.62,1.34,3.42)
   for(let j=-1;j<=1;j++)a.box(col,j*1.82,.45,1.75,.24,1.6,.22)
   a.dot(lemon,0,-.71,1.96,.67)
   cars.push(place(a.bake(),0,d-2,43,28))
  }
  anim.push(t=>{
   spin.rotation.z=t*.082
   cars.forEach((o,i)=>{const u=t*.082+i*tau/16;o.position.set(Math.cos(u)*r,spin.position.y+Math.sin(u)*r,2-d)})
  })
 }
 for(const d of [141,1640])wheel(d)
 for(const d of [328,1200]){
  const a=assembly()
  a.round(red,0,11,0,48,1.6,48);a.peak(red,0,16,0,49,10,49)
  a.round(lemon,0,10.1,0,48.6,.38,48.6);a.peak(gold,0,22,0,2,6,2);a.star(lemon,0,24,0,2.4)
  for(let i=0;i<24;i++){
   const x=Math.cos(i*tau/24),z=Math.sin(i*tau/24)
   a.beam(cream,0,21.2,0,x*24,11,z*24,.92)
   a.dot(lemon,x*23.9,10.94,z*23.9,1.1)
   if(i%3===0){
    a.round(gold,x*18,8.83,z*18,.26,5.4,.26)
    horse(a,x*18,7.7,z*18,.91)
   }
  }
  const carousel=place(a.bake(),0,d,1.8,36)
  anim.push(t=>carousel.rotation.y=t*.27)
 }
 for(const d of [430,521,1305,1420]){
  const a=assembly()
  const pt=(i,j)=>[i*3.2,18+6*Math.sin(i*.33)+2*Math.sin(.7*i),j*1.28]
  for(let i=-17;i<=17;i++){
   for(const j of [-1,1])a.beam(j>0?red:teal,...pt(i,j),...pt(i+1,j),.77)
   a.beam(cream,...pt(i,-1),...pt(i,1),.37)
   a.dot(lemon,...pt(i,1.42),.62)
  }
  for(const o of c.obstacles.filter(o=>o.d===d)){
   const i=Math.round(o.x/3.2)
   a.beam(teal,o.x,9,0,...pt(i,0),1.45)
   a.beam(teal,o.x,9,0,...pt(i+2,0),.92)
  }
  place(a.bake(),0,d,0,18)
  const car=assembly()
  car.box(red,0,0,0,4.9,1.8,3.12);car.box(lemon,0,-.32,0,5.1,.26,3.22)
  for(const j of [-1,1]){car.orb(mint,j,1,0,1.42,1.87,1.41);car.orb(night,j,-1,1.4,1.03,1.03,.53)}
  const source=car.bake()
  for(let k=0;k<3;k++){
   const o=place(k?source.clone():source,0,d,0,20)
   anim.push(t=>{
    const i=((t*7+d+k*1.6)%34)-17
    const p=pt(i,0)
    o.position.set(p[0],c.grade(d)+p[1]+1.65,-d)
    o.rotation.z=Math.atan((1.98*Math.cos(i*.33)+1.4*Math.cos(i*.7))/3.2)
   })
  }
 }
 // Masonry, guide lights and structural barriers are generated from the collision solids.
 const rows=new Map()
 for(const o of c.obstacles){
  const {d,x,h,w,l,type}=o
  if(!rows.has(d))rows.set(d,assembly())
  const a=rows.get(d),dark=['manor','hall','maze'].includes(type),face=l+.13
  if(type==='hall'){
   const inner=Math.sign(x)*22.92
   a.box(night,x,4,0,2,21,19.5)
   for(const j of [-1,1]){
    a.box(plum,inner,5,j*5,1,15,1)
    a.box(mint,inner*.984,4,j*5,.49,2,.46)
   }
   a.box(violet,inner,4,0,.38,6,5)
   a.box(night,inner*.994,4,0,.43,5,4)
   a.orb(gold,inner*.98,4,0,.75,2.6,2.2)
   continue
  }
  const tint=dark?plum:type==='railPost'?teal:type==='wheel'?blue:type==='booth'?red:0x9f284b
  a.box(tint,x,h/2-1,0,2*w,h+2,l*2)
  a.box(dark?smoke:cream,x,h-.2,0,2*w+.12,.38,l*2+.14)
  for(const j of [-1,1]){
   a.box(dark?violet:gold,x+j*(w-.41),h/2,face,.85,h,.32)
   a.box(dark?mint:lemon,x+j*(w-.4),h/2,face+.21,.19,h,.18)
  }
  const n=Math.max(1,Math.floor(w*.48))
  for(let i=0;i<n;i++){
   const X=x-w+2*w*(i+.5)/n
   a.box(dark?night:teal,X,h*.52,face,w/n*1.48,h*.54,.17)
   if(dark){
    a.peak(night,X,h*.83,face,w/n*1.5,1.61,.35)
    for(const j of [-1,1])a.orb(i%2?mint:gold,X+.59*j,h*.58,face+.2,.78,.35,.18,-j*.35)
   }else{
    a.star(lemon,X,h*.58,face+.3,Math.min(w/n*.59,1.28))
    a.box(gold,X,.96,face+.18,w/n*1.63,.28,.31)
   }
  }
  if(type==='booth'||type==='ticket'){
   for(let i=0;i<2*n;i++)a.box(i%2?red:cream,x-w+w*(i+.5)/n,h+.37,0,w/n+.02,.78,l*2+1.45)
  }
 }
 for(const [d,a] of rows){
  const item=c.obstacles.find(o=>o.d===d)
  if(item.type==='ticket'||item.type==='finish'){
   const h=12
   a.box(teal,0,h-1.6,0,89,3.2,2.5)
   for(let j=-42;j<=42;j+=2)a.dot(j%4===0?lemon:pink,j,h-1,1.44,.62)
   for(const j of [-1,1])a.star(lemon,19*j,13.5,1.8,2.46)
   if(d!==1852)sign(a,'LUNA',13.6,2,1.48,lemon)
  }
  place(a.bake(),0,d,0,0,item.type==='hall'?21:3)
 }
 // Inside the manor the roof follows every change of pitch, including the final climb.
 for(let i=0;i<16;i++){
  const d=710+18.5*i,mid=d+9.25,a=assembly(),slope=(c.grade(d+18.5)-c.grade(d))/18.5
  a.box(night,0,12,0,48,1.55,20.3,0,Math.atan(slope))
  a.box(smoke,0,10.42,0,46,.42,.76)
  a.round(gold,0,9.7,0,.17,1.51,.17)
  a.round(plum,0,8.87,0,4,.53,4)
  for(let j=-2;j<=2;j++)a.orb(j%2?mint:lemon,j*.78,8.57,.55,.46,.88,.46)
  place(a.bake(),0,mid,0,0,20)
 }
 for(const d of [710,1006]){
  const a=assembly()
  a.box(plum,0,14.1,0,87,6,3)
  if(d===710){
   a.peak(smoke,0,19,0,45,11,10)
   for(const j of [-1,1]){
    const X=31*j
    a.round(smoke,X,13,0,12,29,11)
    a.peak(violet,X,34,0,16,16,15);a.orb(mint,X,42,0,1.8,1.8,1.8)
    for(const y of [5,13,21]){a.box(night,X,y,5.46,4.5,6,.54);a.box(gold,X,y,5.8,3.4,4.21,.2);a.box(plum,X,y,5.98,.48,5,.33)}
   }
   ghost(a,0,22,5.13,2.53)
   sign(a,'GHOST',14.3,5.35,1.15,mint)
  }else{a.star(lemon,0,14,1.9,2.3)}
  place(a.bake(),0,d,0,0,3)
 }
 for(const f of c.features.filter(o=>o.kind==='jump')){
  const a=assembly()
  // The jump impulse acts at the leading edge. Keep the approach flush to the snow.
  const lift=z=>c.grade(f.d-z)-c.grade(f.d)
  for(let j=0;j<6;j++){
   const h=lift(j+1)-lift(j)
   a.box(j%2?gold:red,0,lift(j+.5)-.041,j+.5,f.w*2,.19,Math.hypot(1,h)+.025,0,-Math.atan(h))
  }
  for(const j of [-1,1])for(const z of [0,2.8])a.beam(white,j*2.7,lift(z+2.6)+.126,z+2.6,0,lift(z+.5)+.126,z+.5,.31)
  place(a.bake(),f.x,f.d,0)
 }
 for(let i=0;i<47;i++){
  const d=20+40*i
  if(d>680&&d<1030)continue
  const a=assembly()
  for(const j of [-1,1]){
   const X=48*j,accent=[pink,red,teal,violet][(i+(j+1))%4]
   a.box(night,X,0,0,9,14,14);a.box(accent,X,7,0,11,.88,16)
   a.peak(i%2?red:blue,X,10,0,14.5,6,18);a.dot(lemon,X,13,0,1.22)
   for(let k=-1;k<=1;k++)a.box(cream,43.41*j,3.5,k*3.8,.21,3.3,2.8)
   a.round(teal,42.8*j,2.4,12,.43,11,.45)
   a.orb(lemon,42.8*j,8,12,1.73,1.73,1.73)
   if(!lite){
    for(let k=0;k<5;k++)a.orb([red,lemon,blue,aqua,pink][k],X+k*.75,12+k%3*1.64,10,2,2.75,2)
    a.box(gold,X,3.8,7.1,5.84,3.5,.26)
   }
  }
  if(i%3===0){
   for(let j=-10;j<10;j++){
    const h=k=>10+5*(k/10)**2
    a.beam(night,j*4.4,h(j),0,(j+1)*4.4,h(j+1),0,.14)
    a.dot([red,lemon,aqua,pink][(j+12)%4],j*4.4,h(j)-.46,0,.87)
   }
  }
  place(a.bake(),0,d,0,0,17)
 }
 // Soft visual boundaries always sit outside the 84 m physics envelope.
 for(let d=0;d<1880;d+=80){
  const a=assembly()
  for(let i=0;i<8;i++)for(const j of [-1,1]){
   const at=i*10,x=42.65*j,y=k=>c.grade(k+d)-c.grade(d)
   a.box(teal,x,y(at)+.63,-at,.55,2,.55)
   a.beam(cream,x,y(at)+1,-at,x,y(at+10)+1,-at-10,.28)
  }
  place(a.bake(),0,d,0,70,25)
 }
 release()
 return {group,instances:pieces.length,dispose(){anim.length=0;pieces.length=0},update(v){
  for(const {o,d,range,near} of pieces)o.visible=d+near+range>=v.d&&d-v.d<(lite?208:290)+range
  for(const f of anim)f(reduced?0:v.tick/120)
 }}
}
export function parade(T,c,lite,reduced){
 const {assembly,release}=builder(T,lite),node=new T.Group(),lines=[],templates=new Map()
 function make(type){
  if(templates.has(type))return templates.get(type).clone()
  const a=assembly()
  if(type==='boo')ghost(a,0,1.53,0,1)
  if(type==='cup'){
   a.round(gold,0,.32,0,4.92,.57,3.24)
   a.round(pink,0,1.36,0,4.32,1.89,3.07);a.round(cream,0,2.38,0,4.51,.28,3.2)
   a.round(wood,0,2.53,0,3.96,.08,2.77)
   a.ring(gold,2.09,1.62,0,.75,.22)
   a.orb(white,0,2.59,0,2.4,.61,1.6)
   a.star(lemon,0,1.36,1.6,.81)
  }
  if(type==='railcar'){
   for(let j=-1;j<=1;j++){
    const x=j*5.06
    a.box(red,x,1.17,0,4.97,1.95,3)
    a.box(lemon,x,.67,1.53,4.94,.31,.12)
    a.box(blue,x,2,0,4.44,.37,2.58)
    for(const k of [-1,1]){
     a.orb(night,x+1.5*k,.43,1.39,.9,.88,.46)
     a.orb(mint,x+k,2.64,0,1.34,1.32,1.25)
     for(const s of [-1,1])a.orb(night,x+k+s*.22,2.72,.58,.16,.26,.16)
    }
   }
  }
  if(type==='float'){
   a.box(violet,0,.78,0,8.5,1.5,3.2);a.box(gold,0,1.56,0,8.5,.3,3.29)
   for(let i=-3;i<=3;i++)a.dot(cream,i,.73,1.65,.41)
   for(const j of [-1,1]){a.orb(red,j*3,2.47,0,2,1.89,1.88);a.star(lemon,j*3,2.47,1,1.23)}
   a.orb(cream,0,2.46,0,3,2.58,2.55);a.round(red,0,3.59,0,2.32,.43,2)
   for(const k of [-1,1])a.orb(night,k*.52,2.68,1.17,.27,.35,.25)
   a.orb(plum,0,2.37,1.21,.28,.19,.24)
  }
  const mesh=a.bake();templates.set(type,mesh);return mesh
 }
 for(const row of c.traffic){
  const g=new T.Group();node.add(g)
  const bound=row.type==='boo'?23:48,n=Math.ceil((bound+row.w)/row.period)+1
  for(let i=-n;i<=n;i++)g.add(make(row.type))
  lines.push({row,g,n,bound})
 }
 release()
 return {node,update(v){
  for(const {row:a,g,n,bound} of lines){
   const rem=a.d-v.d;g.visible=rem>=-2.4&&rem<(lite?128:170)
   if(!g.visible)continue
   const centre=a.phase+a.speed*v.tick/120
   const wrapped=centre-a.period*Math.round(centre/a.period)
   for(let i=-n;i<=n;i++){
    const o=g.children[i+n],x=wrapped+i*a.period
    o.visible=Math.abs(x)<bound+a.w
    o.position.set(x,a.base,-a.d)
    if(a.type==='boo'&&!reduced)o.rotation.z=.065*Math.sin(.035*v.tick+x*.18)
    if(a.type==='cup')o.rotation.y=reduced?0:.74*Math.sin(v.tick*.024)
   }
  }
 }}
}
