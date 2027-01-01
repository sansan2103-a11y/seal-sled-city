import {sculpture} from './dawnModels.mjs?v=20'
import {tideLane,bellY,beam,wind} from '../engine/dawn.mjs?v=20'
import {gold,milk,ink,amber,red,light,teal,cream,cedar} from './yuProps.mjs?v=18'
const P=Math.PI,C=Math.cos,S=Math.sin,blue=0x24dced,pink=0xff4174,rose=0xfe7595,violet=0x8f52ef
// Additions attach to the existing world. No other render loop or input handlers.
export function district(T,c,lite,reduced){
 const group=new T.Group(),k=sculpture(T,lite),{model,build}=k,items=[],id=c.id,m=c.dawn||tideLane
 function add(o,d,x,y=0,scale=1,run=null,range=2,behind=1.5){
  const h=c.ground(d,x)+y
  o.position.set(x,h,-d);o.scale.setScalar(scale);group.add(o);items.push({o,d,h,run,range,behind})
  return o
 }
 function strip(d,e,x,w,col,traffic=false){
  const a=build(),mid=(d+e)/2,base=c.ground(mid,x),n=Math.ceil((e-d)/(id===4?1.25:4)),sz=(e-d)/n
  for(let j=0;j<n;j++){
   const z=d+j*sz,off=mid-z-sz/2
   for(let s of [-1,1]){
    let p=x+s*(w-.14),y=c.ground(z,p)-base+.16,r=c.ground(z+sz,p)-base+.16
    a.bar(j%2?milk:col,p-x,y,off+sz/2,p-x,r,off-sz/2,.29,.1)
    if(!(j%(id===4?10:3)))a.bar(col,0,c.ground(z+sz,x)-base+.115,off-sz/2,s*w*.69,c.ground(z+sz*.25,x+s*w*.69)-base+.12,off+sz*.25,.39,.13)
   }
  }
  return add(a.bake(),mid,x,0,1,null,(e-d)/2+3,-3)
 }
 function pickup(name,rows,size,high=2.72){
  for(const [d,x]of rows){
   add(model(name),d,x,high,size,(o,v,y)=>{
    if(v.lastItem===d||v.d>d+3){o.visible=false;return}
    if(!reduced){o.rotation.y=.28*S(v.tick*.019+d);o.position.y=y+.18*S(v.tick*.027+d)}
   },4,0)
   strip(d-8,d+2,x,name==='pearl'?5.3:name==='snow'?4.8:4.55,name==='pumpkin'?amber:name==='scroll'?pink:blue)
  }
 }
 if(id===1){
  for(const [d,x]of m.buoys)for(const h of (x?[x,-x]:[0])){
   strip(d-6,d+4,h,4.8,teal)
   const a=build()
   for(let s of [-1,1]){
    const p=s*4.73,off=c.ground(d,h+p)-c.ground(d,h)
    for(let j=0;j<4;j++)a.round(j%2?milk:red,p,off+j*.45+.25,0,1-j*.1,.5,1-j*.1)
    a.round(ink,p,off+2.88,0,.14,3,.14)
    a.box(s>0?red:teal,p+s*.79,off+4,0,1.53,.88,.12)
   }
   add(a.bake(),d,h,0,1,(o,v)=>{if(v.flag===d)o.visible=false})
  }
  for(let [d,x] of [[132,-40],[286,52],[529,-49],[721,45]]){
   const o=add(model('boat'),d,x,16,2.2,(o,v,y)=>{if(!reduced){o.position.y=y+S(v.tick*.012+d);o.rotation.z=S(v.tick*.012+d)*.052}},16)
   o.rotation.y=-.48*Math.sign(x)
   const wire=build()
   for(let s of [-1,1])wire.bar(ink,s*7.7,15,0,s*3,-2,0,.13)
   add(wire.bake(),d,x)
   add(model('star'),d,x,12,.83)
  }
  for(let d=75;d<800;d+=136){
   const a=build()
   for(let i=-7;i<=7;i++){let y=17+i*i*.16
    a.bar(ink,i*6,y,0,(i+1)*6,17+(i+1)**2*.16,0,.1)
    if(i%2===0)a.put(new T.ConeGeometry(1.4,2.86,3),i%4?red:teal,i*6,y-1,0,1,1,1,P)}
   add(a.bake(),d,0)
  }
 }
 if(id===2){
  pickup('lamp',m.lamps,.94)
  for(let [d,x]of [[173,37],[387,-36],[620,30],[845,-45],[1010,40]]){
   const a=build()
   for(let s of [-1,1])a.bar(ink,s*72,58+11*s,0,0,31,0,.24)
   a.round(ink,0,28,0,.73,7,.73);a.box(red,0,21,0,12,9,7);a.box(cream,0,21,0,12.18,5,7.19)
   for(let j=-2;j<=2;j++)a.box(j%2?ink:0xf9af66,j*2.28,21,.1,1.95,4.74,7.35)
   a.box(milk,0,25.6,0,13,.94,7.7);a.box(ink,0,16.7,0,12,.91,7)
   add(a.bake(),d,x,0,1,(o,v)=>{if(!reduced)o.position.x=x+S(v.tick*.002+d)*8},24)
   const cord=build()
   for(let j=0;j<7;j++){
    const u=j*10-30,y=14+(j-3)**2*.47
    add(model('lamp'),d,u,y,1.19)
    cord.bar(ink,u,y+2.3,0,u,32,0,.077)
   }
   cord.box(ink,0,32,0,90,.23,.22)
   add(cord.bake(),d,0)
  }
 }
 if(id===3){
  pickup('snow',m.rings,1,4.45)
  for(let d=105;d<1380;d+=212){
   const a=build()
   for(let s of [-1,1]){
    for(let j=0;j<5;j++)a.put(new T.OctahedronGeometry(1),j%2?0x829fff:blue,s*(47+j*4),8,-j*3,5,13+(j%3)*8,5,s*.3)
    a.bar(milk,s*45,14,0,s*16,26,0,.55)
   }
   add(a.bake(),d,0,0,1,null,22)
   add(model('owl'),d,(d%3?-1:1)*36,15,3.78)
   add(model('snow'),d,0,26,2.98,(o,v)=>{if(!reduced)o.rotation.z=v.tick*.003},16)
  }
 }
 if(id===4){
  for(const b of m.blizzard){
   const [d,e,f,x]=b,s=Math.sign(f),a=build()
   strip(d,e,x,5.5,blue)
   for(let z=-36;z<=36;z+=12)for(let j of [-1,1])a.bar(light,z,10,0,z-3*s,10+2*j,0,.51)
   add(a.bake(),d,0)
   for(let j of [d-24,e-17]){
    const p=-36*s
    const pole=build();pole.round(red,0,10,0,.68,22,.68);pole.orb(light,0,21,0,1.4,1.4,1.4)
    add(pole.bake(),j,p)
    add(model('wind'),j,p,20,1.7,(o,v)=>{o.rotation.y=s<0?P:0;o.rotation.z=.1+Math.abs(wind(b,v.tick))*.024})
   }
   const snow=build()
   for(let j=0;j<(lite?19:55);j++){
    const p=j*75%83-41,y=11+(j*53)%12,z=j*17%61-30
    snow.bar(milk,p,y,z,p+s*3.7,y+.6,z,.14)
   }
   add(snow.bake(),(d+e)/2,0,1,1,(o,v)=>{if(!reduced)o.position.x=s*(v.tick%128)*.135},35)
   add(model('fox'),d+34,47*s,6,4.7)
  }
 }
 if(id===5){
  pickup('pumpkin',m.candles,.92)
  for(const [d,x]of m.haunts){
   const a=build()
   for(let i=-4;i<=4;i++)a.orb(i%2?violet:0x532697,i*1.44,.14,i%3,3.47,.9,6.9)
   for(let i of [-1,1]){a.orb(milk,1.9*i,1.1,0,1.7,2.42,1,.25*i);a.orb(pink,1.9*i,1.3,.6,.82,1.52,.51)}
   add(a.bake(),d,x,0,1,(o,v)=>{o.scale.y=v.lantern>d?.23:1},7)
   strip(d-10,d+10,x,7,violet)
  }
  for(let d of [126,631,991,1625])for(let s of [-1,1])add(model('pumpkin'),d,31*s,19,3.63,(o,v,y)=>{if(!reduced)o.position.y=y+S(.012*v.tick+d)})
 }
 if(id===6){
  pickup('key',m.keys,.88)
  for(const [d,x] of m.hammers){
   const a=build();a.box(cedar,0,16,0,89,1.3,2.3)
   for(let s of [-1,1]){a.box(ink,43*s,8,0,1.21,22,2);a.box(amber,s*2,12,0,.55,7,.61)}
   add(a.bake(),d,x,0,1,null,4)
   add(model('bell'),d,x,0,1,(o,v,y)=>{o.position.y=y+bellY(d,v.tick)},4,3.6)
   for(let s of [-1,1]){
    const lamp=build();lamp.round(s<0?pink:blue,0,0,0,4,.48,4,0,P/2)
    add(lamp.bake(),d,x,14,1,(o,v)=>{o.visible=(bellY(d,v.tick)>1.85)===(s>0)})
   }
  }
 }
 if(id===7){
  for(const [p,q]of m.mirrors)for(const d of [p,q]){
   const top=build();top.box(ink,0,13,0,86,1.21,1)
   for(let s of [-1,1]){
    add(model(s<0?'sun':'moon'),d,s*19,12,1.81)
    const z=build()
    for(let i=0;i<11;i++)z.box(s<0?gold:blue,0,.44+i,0,37,.27,.38)
    add(z.bake(),d,s*23.5,0,1,(o,v)=>{o.visible=d===q&&!(v.mark===p&&v.sign===-s)},3,2)
    top.box(gold,s*5,6,0,.26,12,.29)
   }
   add(top.bake(),d,0)
   strip(d-10,d+10,0,5,gold)
  }
 }
 if(id===8){
  pickup('scroll',m.scrolls,.97)
  for(const [d,x]of m.traps){
   const a=build()
   for(let j=0;j<5;j++)a.box(j%2?red:pink,0,.46+j*.76,0,15.4,.21,.36)
   add(a.bake(),d,x,0,1,(o,v)=>{o.scale.y=!beam(d,v.tick)||v.escape===d?.025:1},3,2.32)
   const b=build()
   for(let s of [-1,1]){b.round(ink,s*7.66,1.18,0,.44,2.42,.44);b.orb(red,s*7.66,2.64,0,.82,.91,.82)}
   add(b.bake(),d,x);strip(d-6,d+3,x,7.7,red)
  }
  for(let d of [195,750,1227,1834,2350]){
   for(let s of [-1,1])add(model('fox'),d,s*33,17,3.72)
   const a=build()
   for(let j=0;j<6;j++){let u=1-j*.13;a.box(j%2?ink:red,0,j*4,-j*5,90*u,1.4,7);for(let s of [-1,1])a.bar(ink,44*u*s,j*4,-j*5,50*u*s,j*4+5,-j*5,1.4)}
   add(a.bake(),d,0,26,1,null,28)
  }
 }
 if(id===9){
  pickup('pearl',m.pearls,1)
  for(const [d,e,s]of m.currents){
   const a=build()
   for(let j=0;j<(lite?8:20);j++){
    const x=-35+(j*13)%67,y=11+(j*7)%8,z=j*19%63-30
    for(let h of [-1,1])a.bar(blue,x,y,z,x-2.9*s,y+h*1.5,z,.3)
   }
   add(a.bake(),(d+e)/2,0,0,1,(o,v)=>{if(!reduced)o.position.x=s*((v.tick*.12)%12-6)},33)
   const whale=add(model('whale'),d+16,-s*27,23,3.51,(o,v,y)=>{if(!reduced){o.position.x=-s*25+s*14*S(v.tick*.006);o.position.y=y+3*C(v.tick*.008)}} ,28)
   whale.rotation.y=s>0?-.47:3.61
  }
 }
 if(id===10){
  for(const [d,x] of m.gusts){
   add(model('wing'),d,x,6,1.14)
   for(let j=0;j<3;j++)add(model('snow'),d+9+j*9,x,5+j*2.7,1.25,null,4,0)
  }
  for(const [d,x] of m.storms){
   strip(d-17,d+17,x,5,blue)
   for(let p of [-28,-9,10,29])if(Math.abs(x-p)>7)add(model('cloud'),d,p,14,2.9)
  }
  for(let d=125;d<3070;d+=414)add(model('airship'),d,32*S(d),27,4.31,(o,v)=>{o.rotation.y=S(d)*.74;if(!reduced)o.position.x=32*S(d)+13*S(v.tick*.005)},26)
 }
 if(id===11){
  pickup('star',m.stars,.98)
  const a=build()
  for(let j=-2;j<=2;j++)a.box(j%2?gold:light,0,-.18,j*2,5,.22,1.83)
  add(a.bake(),0,0,0,1,(o,v)=>{o.visible=v.d<v.grace&&!v.air&&!c.hasFloor(v.d,v.x);o.position.set(v.x,v.y,-v.d);o.rotation.x=Math.atan(c.grade(v.d+1)-c.grade(v.d))},3000)
  for(const b of c.bridges)if(!b.spans.length){
   const x=c.jumps.filter(([d])=>d===b.d0-3).map(p=>p[1])
   for(const p of x)add(model('wing'),b.d0,p,8,1.17)
   for(let s of [-1,1])add(model('starbird'),b.d1,s*27,12,3.9,(o,v,y)=>{if(!reduced)o.position.y=y+S(.02*v.tick)*2},10)
  }
 }
 k.dispose()
 return {group,update(v){
  for(const {o,d,run,h,range,behind}of items){
   o.visible=d-v.d>=-behind-(range>4?range:0)&&d-v.d<(lite?180:266)+range
   if(o.visible&&run)run(o,v,h)
  }
 }}
}
// Crossing phase and hitbox dimensions are keyed to c.traffic, including ura speeds.
export function flotilla(T,c,lite,reduced){
 const k=sculpture(T,lite),node=new T.Group(),rows=[]
 for(const a of c.traffic){
  const g=new T.Group(),n=Math.ceil((43+a.w)/a.period)+1
  for(let j=-n;j<=n;j++){
   const o=k.model(a.type)
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
   const box=o.geometry.boundingBox,size=box.getSize(new T.Vector3()),centre=box.getCenter(new T.Vector3())
   const sx=Math.sign(a.speed)*a.w*2/size.x,sy=a.h/size.y,sz=a.l*2/size.z
   o.scale.set(sx,sy,sz)
   o.userData.shift=centre.x*sx
   o.position.set(0,a.base-box.min.y*sy,-a.d-centre.z*sz)
   g.add(o)
  }
  node.add(g);rows.push({a,n,g})
  const p=k.build()
  for(let s of [-1,1])p.box(c.id===9?blue:c.id===10?gold:pink,0,.085,s*a.l,85,.081,.21)
  const rail=p.bake();rail.position.set(0,a.base,-a.d);node.add(rail)
  rows.at(-1).rail=rail
 }
 k.dispose()
 return {node,update(v){
  for(const {a,n,g,rail}of rows){
   rail.visible=g.visible=a.d-v.d>=-a.l-1.05&&a.d-v.d<(lite?181:245)
   if(!g.visible)continue
   const centre=a.phase+a.speed*v.tick/120
   g.children.forEach((o,j)=>{
    const x=centre+(j-n-Math.round(centre/a.period))*a.period
    o.position.x=x-o.userData.shift;o.visible=Math.abs(x)<43+a.w
   })
  }
 }}
}
