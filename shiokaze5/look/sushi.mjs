// All moving positions are evaluated from the same clock as collisions. No timers or extra RAF.
import {shop,ink,cream,milk,red,gold,amber,wine,teal,sea,cedar,coal,leaf,light} from './omakase.mjs?v=18'
const S=Math.sin,C=Math.cos,pi=Math.PI
function sceneBank(T,c,lite){
 const root=new T.Group(),items=[]
 function add(o,x,d,h=0,r=0,fn){
  root.add(o);o.position.set(x,c.grade(d)+h,-d)
  items.push({o,d,r,fn});return o
 }
 function update(v){
  for(const {o,d,r,fn} of items){
   o.visible=d+r>=v.d-17&&d-r<=v.d+(lite?166:260)
   if(o.visible&&fn)fn(o,v)
  }
 }
 return {add,group:root,items,update,dispose(){items.length=0}}
}
function conform(o,c,d){
 const g=o.geometry,p=g.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+c.grade(d-p.getZ(i))-c.grade(d))
 g.computeVertexNormals();g.computeBoundingSphere();return o
}
export function sushiFloor(T,lite,c,reduced){
 const bank=sceneBank(T,c,lite),kit=shop(T,lite),{build}=kit
 const {belts,rings,plate}=c.kaiten
 const tone=[0xe6af79,0xedba88,0xe9b579,0xf3c590,0xebba86,0xf1c18b,0xedbb7f,0xe6b481]
 const bounds=[-48,980,1550,...c.bridges.flatMap(b=>[b.d0,b.d1]),2888].sort((a,b)=>a-b)
 for(let i=1;i<bounds.length;i++){
  const end=bounds[i]
  for(let a=bounds[i-1];a<end;a+=72){
   const b=Math.min(end,a+72),mid=(a+b)/2
   const kitchen=mid>=980&&mid<1550,spans=c.bridges.find(q=>q.d0<mid&&q.d1>mid)?.spans??[[-42,42]]
   if(!spans.length)continue
   const cols=[],pos=[],idx=[],color=new T.Color()
   function strip(x1,x2,mat,y=0){
    const n=Math.ceil((b-a)/2),off=pos.length/3
    for(let j=0;j<=n;j++){
     const d=a+(b-a)*j/n
     color.setHex(mat).multiplyScalar(.974+.026*S(d*.45+x1*.23))
     for(const x of [x1,x2]){pos.push(x,c.grade(d)-c.grade(mid)+y,mid-d);cols.push(...color.toArray())}
     const s=off+2*j
     if(j<n)idx.push(s,s+1,s+2,s+2,s+1,s+3)
    }
   }
   for(const [l,r] of spans){
    for(let x=l;x<r;x+=3){
     const e=Math.min(x+3,r)
     strip(x,e-.042,kitchen?(x%2===0?0x98beb7:0xa8cbc3):tone[Math.abs(x+48)%8]);strip(e-.042,e,kitchen?0x638983:0xc78d5d)
     if(!lite&&!kitchen){
      const u=x+.24+.35*Math.abs(S(x*12))
      strip(u,u+.048,0xd89e6d,.012)
      strip(x+1.7,x+1.79,0xf7d09b,.012)
     }
    }
    for(const x of [l+.4,r-.4])strip(x-.4,x+.4,wine,.024)
    for(const x of [l+.91,r-.91])strip(x-.12,x+.12,gold,.028)
   }
   const g=new T.BufferGeometry()
   for(const [n,u] of [['position',pos],['color',cols]])g.setAttribute(n,new T.Float32BufferAttribute(u,3))
   g.setIndex(idx);g.computeVertexNormals()
   bank.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.39})),0,mid,0,36)
  }
 }
 // Low strips follow the actual slope. Laser-cut arrows point with the conveyor.
 for(const [a,b,sign] of belts)for(const side of [-1,1]){
  const dir=side*sign<0?1:-1,x=side*15,col=dir>0?0x178f8a:0xa3363e
  for(let d=a;d<b;d+=48){
   const len=Math.min(b-d,48),m=d+len/2,o=build()
   for(let j=0;j<len;j+=2){
    const s=Math.min(2,len-j)
    o.box((j%4)?col:(dir>0?0x117d76:0x922a3a),0,0,len/2-j-s/2,10,.115,s)
   }
   for(const k of [-1,1])for(let j=0;j<len;j+=4)o.box(gold,k*4.92,.062,len/2-j-1.98,.18,.07,Math.min(4,len-j))
   bank.add(conform(o.bake(),c,m),x,m,0,28)
  }
  const a1=build()
  for(const k of [-1,1])a1.bar(cream,0,.13,-dir*1.35,k*2.54,.13,dir*1.35,.65,.18)
  const arrow=a1.bake()
  const n=Math.floor((b-a)/14)
  for(let i=0;i<n;i++)bank.add(i?arrow.clone():arrow,x,a,0,b-a,(o,v)=>{
   const d=a+2+((i*(b-a-4)/n+(reduced?0:v.tick/120*dir*6))%(b-a-4)+(b-a-4))%(b-a-4)
   o.position.set(x,c.grade(d),-d);o.rotation.x=Math.atan((c.grade(d+1)-c.grade(d-1))/2)
  })
 }
 for(const lane of c.oncoming){
  const a=build(),m=(lane.d0+lane.d1)/2
  for(let d=lane.d0;d<lane.d1;d+=3){
   const len=Math.min(lane.d1-d,3)
   a.box(ink,0,0,m-d-len/2,7.2,.13,len)
   for(const x of [-2.46,2.46])a.box(0x8ca0a9,x,.07,m-d-len/2,.39,.09,len)
   if(d%2===0)a.box(gold,0,.08,m-d-len/2,.36,.095,1.5)
  }
  bank.add(conform(a.bake(),c,m),0,m,0,110)
 }
 for(const kind of ['ice','deep'])for(const [x,d,w,l] of c.patches[kind]){
  const a=build(),ice=kind==='ice'
  for(let j=-15;j<15;j++){
   const t=(j+.5)/15
   a.box(ice?(j%3?0x98ce45:0xbcdf50):(j%3?0x632619:0x702b18),0,.104,-t*l,2*w*Math.sqrt(1-t*t),.06,l/15+.02)
   if(j%5===0)a.box(ice?light:0xa55a39,-w*.33,.155,-t*l,w*.46,.05,.27)
  }
  bank.add(conform(a.bake(),c,d),x,d,0,l)
 }
 for(const j of c.jumps){
  const a=build()
  for(let i=0;i<7;i++)a.box(i%2?red:0xe63c13,0,.116,i+.5,j[2]*2,.13,1)
  for(const z of [0,3])for(const s of [-1,1])a.bar(light,0,.22,z+.3,s*3.25,.22,z+2.6,.49,.16)
  bank.add(conform(a.bake(),c,j[0]),j[1],j[0],0,10)
 }
 for(const b of c.bridges.slice(0,3)){
  const [lo,hi]=b.spans.length?[b.spans[0][1],b.spans[1][0]]:[-42,42],d=b.d0,m=(hi+lo)/2
  const o=build()
  for(let j=0;j<hi-lo;j++)o.box(j%2?ink:gold,lo+j+.5,.02,.65,1,.1,1.3)
  o.box(wine,m,-1,0,hi-lo,2,1)
  if(b.spans.length){
   const l=b.d1-d
   for(let i=0;i<l;i+=3)for(const x of [hi,lo])o.box(i%2?red:gold,x,-.33,-i,1,1,3)
   for(let j=0;j<4;j++)for(const s of [-1,1]){
    const x=m+s*(hi-lo)*.62
    for(const z of [-1,1])o.bar(red,x+s*3,.13,12+j*7+z*2,x,.13,12+j*7,.52,.16)
   }
  }
  bank.add(conform(o.bake(),c,d),0,d,0,54)
 }
 const tray=build()
 tray.round(amber,0,0,0,8,.28,8);tray.round(gold,0,.14,0,7.5,.14,7.5);tray.ring(light,0,.2,0,3.55,.13)
 for(const s of [-1,1])tray.bar(cream,s*2,.31,1,0,.31,-1,.55,.12)
 const mesh=tray.bake()
 for(const o of rings)for(let i=0;i<6;i++)bank.add(!i&&o===rings[0]?mesh:mesh.clone(),0,o.d,0,66,(m,v)=>{
  const p=plate(o,i,v.tick);m.position.set(p.x,c.grade(p.d)+.14,-p.d);m.rotation.x=Math.atan((c.grade(p.d+1)-c.grade(p.d-1))*.5)
 })
 // Contact shadow centered on the player. Avoid the bottomless drains.
 const shade=new T.Mesh(new T.CircleGeometry(1,22),new T.MeshBasicMaterial({transparent:true,color:0x341530,opacity:.23,depthWrite:false}))
 bank.group.add(shade)
 kit.dispose()
 return {...bank,update(v){
  bank.update(v);shade.visible=c.hasFloor(v.d,v.x)
  shade.position.set(v.x,c.grade(v.d)+.26,-v.d);shade.rotation.x=-pi/2+Math.atan((c.grade(v.d+1)-c.grade(v.d-1))/2)
  shade.scale.set(1.28,2,1);shade.material.opacity=.21/(1+Math.max(0,v.height||0))
 }}
}
function lantern(b,x,y,z,r){
 b.round(coal,x,y+r*1.24,z,r*.13,r*2,r*.13)
 b.orb(red,x,y,z,2*r,2.55*r,2*r)
 for(const t of [-1,1]){
  b.round(ink,x,y+t*1.23*r,z,r,.26*r,r)
  for(const u of [.64,.86])b.round(wine,x,y+t*u*r,z,r*(u<.7?1.77:1.55),.092*r,r*(u<.7?1.77:1.55))
 }
 b.text('寿',cream,x,y,z+r*1.02,r)
}
function flag(a,x,d,w,h,s,caption,colour){
 // Keep the hem at its original clearance. The lettering sits on the player side of
 // the lintel and gold rail (front at z=2.21). Each glyph gets its own cloth panel.
 const mid=h-s*.38,z=d+1.47,n=caption.length,cell=Math.min(w/n,s*1.18)
 const ribbon=(q,width)=>{
  a.box(colour,q,mid,z,width-.14,s,.34)
  a.box(gold,q,mid-s*.436,z+.19,width-.21,.105,.06)
 }
 a.box(cedar,x,mid+s*.5,z,w+.45,.23,.46)
 for(let i=0;i<n;i++){
  const q=x+(i-(n-1)/2)*cell
  ribbon(q,cell)
  a.text(caption[i],cream,q,mid+s*.023,z+.25,Math.min(s*.78,cell*.83))
 }
 const margin=(w-cell*n)*.5
 if(margin>.45)for(const dir of [-1,1]){
  const q=x+dir*(w-margin)*.5
  ribbon(q,margin)
  if(margin>1.65){
   a.box(gold,q,mid,z+.205,.85,.85,.055,pi*.25)
   a.box(colour,q,mid,z+.25,.54,.54,.05,pi*.25)
  }
 }
}
export function sushiWorld(T,lite,c,reduced){
 const kit=shop(T,lite),{build}=kit,bank=sceneBank(T,c,lite),{add}=bank
 const sections=[['満腹すし丸',80],['注文特急',452],['まぐろ',730],['厨房',990],['板前',1215],['特急',1550],['回収口',1840],['わさび',2080],['お会計',2390],['大漁',2640],['船盛',2810]]
 for(const [title,d] of sections){
  const a=build(),row=c.obstacles.filter(o=>o.d===d)
  for(const o of row){
   const w=o.w,x=o.x
   a.box(cedar,x,4,0,2*w,14,3.4);a.box(ink,x,5,1.72,1.82*w,10,.14)
   for(let j=0;j<Math.ceil(w/1.42);j++){
    const X=x+(j+.5)*2*w/Math.ceil(w/1.42)-w
    a.box(j%3?0xb55a37:0xc97441,X,5,1.86,.48,10,.33)
   }
   for(const s of [-1,1]){
    const X=x+s*(w-.65)
    a.box(wine,X,5.45,2,1.19,11,.46)
    a.box(gold,X,5,2.33,.17,10,.17)
    for(const y of [2.45,4.13])a.bar(light,X-s*1.23,y,2.47,X,3.27,2.47,.41)
   }
   if(w>3)lantern(a,x,6,3.2,1.88)
  }
  a.box(coal,0,12,0,89,2.7,4);a.box(amber,0,10.68,2,88,.34,.42)
  const color=d===990||d===1215?teal:d%3===0?wine:red
  for(let i=1;i<row.length;i++){
   const x0=row[i-1].x+row[i-1].w,x1=row[i].x-row[i].w
   flag(a,(x0+x1)/2,1,x1-x0,11,3.4,d===80?'すし丸':d===2810?'大漁':'寿司',color)
  }
   a.box(0xefad59,0,17,.2,39,9.2,2);a.box(0xffe9bb,0,17,1.37,37.6,8.1,.52)
  a.text(title,wine,0,17,1.88,6.9)
  for(let i=0;i<4;i++)a.box(i%2?ink:teal,0,22.4+i*.57,0,51-i*3,.84,10-i*1.4)
  for(const s of [-1,1])lantern(a,24*s,16.2,3,2.7)
  add(a.bake(),0,d,0,0,(m,v)=>{if(v.d>d+2)m.visible=false})
 }
 for(const o of c.obstacles.filter(o=>['teacupPillar','soyBottle'].includes(o.type))){
  const a=build(),w=o.w*2
  if(o.type==='teacupPillar'){
   a.round(teal,0,4.2,0,w,8.8,w);a.round(leaf,0,8.65,0,w*.91,.17,w*.91)
   for(const h of [.35,.8,7.74,8.39])a.ring(gold,0,h,0,w*.49,.14)
   a.text('茶',cream,0,4.4,w/2+.12,w*.56)
   if(!lite)for(let i=0;i<4;i++)a.orb(cream,(i-1.6)*.63,9.3+i*.92,0,.56+i*.19,1.65,.56)
  }else{
   a.round(coal,0,3,0,w,6,w);a.orb(coal,0,5.8,0,w,3,w)
   a.round(red,0,7.72,0,w*.59,2.48,w*.59)
   a.round(cream,0,3.4,0,w*1.01,3.9,w*1.01);a.text('醤油',wine,0,3.4,w*.52,w*.39)
   a.bar(red,0,7.6,0,w*.41,8.53,0,1.48)
  }
  add(a.bake(),o.x,o.d,0,0,(m,v)=>{if(v.d>o.d+3)m.visible=false})
 }
 // Wall bays, booth seating and a moving parade of dishes outside the playable deck.
 const props=['tuna','tamago','salmon','ikura','shrimp'].map(k=>kit.dish(k))
 // House specials on raised shelves over blocked parts of the counter.
 for(const [i,[,d]] of sections.entries()){
  const row=c.obstacles.filter(o=>o.d===d)
  for(const o of row){
   if(o.w<5.2||Math.abs(o.x)<18)continue
   const X=o.x+(o.x>29?-3:o.x< -29?3:0),size=Math.min(2.8,(o.w-.35)/3.22)
   const m=props[(i+(X>0?2:0))%5].clone()
   m.scale.setScalar(size);m.rotation.y=X>0?-.28:.28
   add(m,X,d-2,10.9,9)
  }
 }
 // Oversized dishes on passing side belts.
 const bays=[]
 for(let i=0;i<5;i++){
  const a=build(),wall=[wine,teal,ink,teal,red][i]
  for(const s of [-1,1]){
   if(i===2){
    for(const z of [-12,12]){
     a.box(0x537071,40*s,20,z,7,17,17)
     a.box(0x85a6a0,39*s,13,z,12,3,21)
     for(let j=0;j<5;j++)a.box(ink,32.8*s,13,z+j*3-6,.21,1.8,.55)
    }
   }
   a.box(wall,s*56,8,0,1,65,49)
   a.box(0xfad7a1,53*s,13,0,1,18,45)
   a.box(cedar,52*s,13,0,.75,1,46)
   for(let j=-4;j<=4;j++)a.box(cedar,52*s,14,j*5,.77,20,.64)
   a.box(coal,43*s,.6,0,2,1.36,48)
   a.box(red,43*s,1.29,0,2,.23,48)
   a.box(cedar,48*s,2.32,0,9,1.1,48)
   a.box(ink,48*s,3,0,8,.43,48)
   a.box(wall,47*s,25,0,18,5,49)
   if(i!==2)for(const z of [-12,12])lantern(a,40*s,19,z,2.7)
   a.box(coal,48*s,16,23,4,44,3);a.box(gold,46*s,15,23,.46,23,.46)
   if(!lite){
    for(let j=0;j<3;j++)a.box(cream,39*s,24-j*1.45,0,.4,.21,47)
    a.round(red,39*s,18,9,1,2.5,1)
   }
  }
  a.box(i===2?0xaf5b39:0x733c32,0,34,0,116,2,49)
  for(let j=-4;j<=4;j++)a.box(cedar,j*11,32.5,0,1,1.7,49)
  a.box(coal,0,30,1,110,3,2)
  a.box(light,0,28.37,2,94,.49,1)
  bays.push(a.bake())
 }
 for(let i=0;i<61;i++){
  const d=i*48
  const id=d<460?0:d<978?1:d<1550?2:d<2380?3:4
  const wall=bays[id].clone()
  wall.rotation.x=Math.atan((c.grade(d+24)-c.grade(d-24))/48)
  add(wall,0,d,0,32)
  for(const s of [-1,1]){
   const o=props[(i+2+s)%5].clone();o.scale.setScalar(2.4)
   add(o,s*48,d,3.35,32,(m,v)=>{
    const at=d+(reduced?0:22*S(v.tick*.003)*s)
    m.position.set(s*48,c.grade(at)+3.32,-at);m.rotation.y=-s*1.08
   })
  }
 }
 // Two return chutes. One large lacquer boat is the landing platform.
 for(const g of c.bridges.slice(0,2)){
  const a=build(),l=g.spans[0][1],r=g.spans[1][0]
  a.box(coal,(l+r)/2,-15,0,r-l,1,g.d1-g.d0)
  a.box(red,(l+r)/2,-5.7,-(g.d1-g.d0)/2,r-l,7,1)
  a.text('回収口',cream,(l+r)/2,-5.2,-(g.d1-g.d0)/2+.65,4)
  add(a.bake(),0,(g.d0+g.d1)/2,0,25)
 }
 for(let i=0;i<6;i++){
  const d=2714+i*24,o=build()
  for(const s of [-1,1]){
   o.box(wine,s*27,-3,0,1.1,10,24.2);o.box(gold,s*27,2,0,1.25,.48,24.2)
   o.box(cedar,s*31,-2,0,8,4.5,24.2)
   const p=props[(i+2+s)%5].clone();p.scale.setScalar(2.34);add(p,s*32,d,.26,8)
  }
  add(conform(o.bake(),c,d),0,d,0,14)
 }
 const seaBed=build()
 for(let i=0;i<24;i++)seaBed.box(i%2?0x267d91:0x3096a7,0,-11,69-i*6.2,100,2,6.3)
 add(seaBed.bake(),0,2744,0,90)
 const mast=build()
 for(const x of [-24,24]){
  mast.round(cedar,x,9,0,1.42,25,1.42)
  mast.box(cream,x,14,0,5.8,17,1)
  mast.text('大',red,x,17.5,.58,5);mast.text('漁',red,x,11,.58,5)
  mast.orb(gold,x,23,0,2,2,2)
 }
 add(mast.bake(),0,2764,0,8)
 const sail=build()
 sail.round(cedar,0,18,0,1.4,42,1.4)
 sail.box(cream,0,22,0,29,26,1)
 sail.round(red,0,22,1,20,.58,20,0,pi/2)
 sail.text('大漁',cream,0,22,1.5,8.2)
 add(sail.bake(),0,2868,0,34)
 for(const b of c.kaiten.knives){
  const a=build()
  a.box(0x9baec3,0,2.69,0,18,4.9,1.33);a.box(milk,0,.36,0,18,.72,1.35)
  a.box(ink,0,5.17,0,18,.43,1.46);a.box(coal,0,9,0,1.73,8,1.22)
  a.text('板前',ink,3.8,2.8,.72,2.37)
  for(const x of [-7,-6,-5])a.orb(gold,x,4.1,.69,.48,.48,.12)
  const blade=a.bake();blade.name='knife'
  add(blade,b.x,b.d,0,0,(m,v)=>{
   m.position.y=c.grade(b.d)+c.kaiten.lift(b,v.tick)*8
   if(v.d>b.d+1.75)m.visible=false
  })
  const q=build();q.box(ink,0,16,0,20,3,1)
  for(const x of [-8.9,8.9])q.box(gold,x,12,0,.25,6,.25)
  add(q.bake(),b.x,b.d,0)
  const pulse=build()
  pulse.box(milk,0,.09,0,18,.13,1.4)
  for(let j=-1;j<=1;j++)pulse.orb(milk,j*5,16,1,2.35,2.35,.87)
  add(pulse.bake(),b.x,b.d,0,0,(m,v)=>{
   m.material.color.setHex(({open:0x23f88b,amber:0xffba22,red:0xff2712})[c.kaiten.knifeLight(b,v.tick)])
  })
 }
 kit.dispose()
 return {...bank,instances:bank.items.length}
}
export function sushiTraffic(T,c,lite,reduced){
 const kit=shop(T,lite),node=new T.Group(),rows=[],lanes=[]
 const protos=Object.fromEntries(['tuna','salmon','tamago','shrimp'].map(k=>[k,kit.dish(k)]))
 const twin=kit.build()
 twin.box(wine,0,.14,0,12.9,.27,3.15)
 const ship=new T.Group();ship.add(twin.bake())
 for(const j of [-1,1]){
  const plate=protos.shrimp.clone();plate.scale.z=.51;plate.scale.y=.94;plate.position.set(3.17*j,.18,0);ship.add(plate)
 }
 protos.shrimp=ship
 const car=kit.build()
 car.box(teal,0,1.4,-.72,5.38,2.42,10.1);car.orb(milk,0,1.33,3.9,5.33,2.46,4.2)
 car.box(red,0,1.14,0,5.4,.48,10.2);car.orb(ink,0,2.04,4.06,4.32,1.27,3.11)
 for(const x of [-1.72,1.72])car.orb(light,x,1.18,5.24,.78,.68,.42)
 car.text('特急',cream,0,2.16,5.69,.79)
 const order=car.bake()
 for(const a of c.traffic){
  const g=new T.Group(),n=Math.ceil((42+a.w)/a.period)+1
  for(let i=-n;i<=n;i++){
   const o=protos[a.type].clone();if(a.type!=='shrimp')o.scale.z=.45
   o.name=a.type;g.add(o)
  }
  node.add(g);rows.push({a,g,n})
 }
 for(const a of c.oncoming){
  const g=new T.Group(),n=Math.ceil((a.d1-a.d0)/a.spacing)+1
  for(let i=0;i<=n;i++){const o=order.clone();o.name='order';g.add(o)}
  node.add(g);lanes.push({a,g})
 }
 kit.dispose()
 return {node,update(v){
  const far=lite?160:245
  for(const {a,g,n} of rows){
   g.visible=a.d-v.d>=-2.58&&a.d-v.d<far
   if(!g.visible)continue
   const x=a.phase+a.speed*v.tick/120,centre=x-a.period*Math.round(x/a.period)
   g.children.forEach((o,i)=>{
    o.position.set(centre+(i-n)*a.period,a.base,-a.d)
    o.visible=Math.abs(o.position.x)<42+a.w
   })
  }
  for(const {a,g} of lanes){
   g.visible=a.d1>v.d-8&&a.d0<v.d+far
   if(!g.visible)continue
   const p=a.phase-a.speed*v.tick/120,start=p+Math.ceil((a.d0-a.l-1.05-p)/a.spacing)*a.spacing
   g.children.forEach((o,i)=>{
    const d=start+i*a.spacing
    o.visible=d<=a.d1+a.l+1.05&&d-v.d<far&&d>=v.d-7.05
    o.position.set(a.x,c.grade(d),-d);o.rotation.x=Math.atan((c.grade(d+1)-c.grade(d-1))/2)
   })
  }
 },dispose(){rows.length=0;lanes.length=0}}
}
