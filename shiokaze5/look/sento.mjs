import {roadSign} from './wayfinding.mjs?v=26'
// All moving positions are evaluated from the same clock as collisions. No timers or extra RAF.
import {workshop,ink,cream,milk,red,gold,amber,wine,teal,sea,cedar,coal,leaf,light} from './yuProps.mjs?v=18'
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
const lake=0x128cb1,aqua=0x52f3ea,pearl=0xeaffef,indigo=0x204d8b,plum=0x7b3152
export function sentoFloor(T,lite,c){
 const bank=sceneBank(T,c,lite),kit=workshop(T,lite),{build}=kit
 const bounds=[...new Set([-55,901,1784,2310,3050,...c.bridges.flatMap(o=>[o.d0,o.d1]),3396])].sort((a,b)=>a-b)
 const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.34})
 for(let i=1;i<bounds.length;i++)for(let a=bounds[i-1];a<bounds[i];a+=54){
  const b=Math.min(bounds[i],a+54),d=(a+b)/2,g=new T.BufferGeometry(),pos=[],cols=[],idx=[],tone=new T.Color()
  const rim=c.bridges.find(r=>r.d0<d&&r.d1>d)
  const sauna=d>1784&&d<2310,out=d>2310
  function quad(x,y,u,v,from,to,color,h=0,k=1){
   const n=pos.length/3
   tone.setHex(color).multiplyScalar(k)
   for(const [p,t] of [[x,from],[y,from],[u,to],[v,to]]){pos.push(p,c.grade(t)-c.grade(d)+h,d-t);cols.push(tone.r,tone.g,tone.b)}
   idx.push(n,n+1,n+2,n+2,n+1,n+3)
  }
  const steps=Math.ceil((b-a)/2.75)
  for(let j=0;j<steps;j++){
   const f=a+j*(b-a)/steps,t=a+(j+1)*(b-a)/steps
   if(rim){
    for(let x=-43;x<43;x+=2){
     const q=.89+.15*S(x*.52+f*.16)+.13*C(f*.86-x*.45)
     quad(x,x+2,x,x+2,f,t,q>1.1?0x49ced3:out?0x14527c:lake,-2.5,q)
    }
   }
   for(const [l,r,L=l,R=r] of rim?.spans||[[-42,42]]){
    const q=rim?(f-rim.d0)/(rim.d1-rim.d0):0,z=rim?(t-rim.d0)/(rim.d1-rim.d0):0
    const x=l+(L-l)*q,y=r+(R-r)*q,u=l+(L-l)*z,v=r+(R-r)*z
    const count=Math.ceil((r-l)/(sauna?2.25:3))
    for(let n=0;n<count;n++){
     const h=n/count,w=(n+1)/count
     const tint=sauna?(n%2?0xd68b55:0xe39d67):out?((n+j)%3?0x8faec5:0xa6bcd2):rim?0xffffff:((n+j)%2?0xb7e0df:0xd1eeea)
     quad(x+h*(y-x),x+w*(y-x),u+h*(v-u),u+w*(v-u),f,t,tint,0,.96+.04*S(n*11+j*7))
     quad(x+h*(y-x),x+h*(y-x)+.063,u+h*(v-u),u+h*(v-u)+.063,f,t,sauna?cedar:0x7fa2aa,.009)
    }
    if(!sauna)quad(x,y,x+(u-x)*.027,y+(v-y)*.027,f,f+.027*(t-f),0x82abb9,.011)
    for(const [p,e,s] of [[x,u,1],[y,v,-1]]){
     const stripe=(w,o,c,h)=>s>0?quad(p+o,p+o+w,e+o,e+o+w,f,t,c,h):quad(p-o-w,p-o,e-o-w,e-o,f,t,c,h)
     stripe(.78,0,j%2?indigo:teal,.023);stripe(.27,.76,rim?gold:cream,.025)
    }
   }
  }
  for(const [key,arr] of [['position',pos],['color',cols]])g.setAttribute(key,new T.Float32BufferAttribute(arr,3))
  g.setIndex(idx);g.computeVertexNormals();bank.add(new T.Mesh(g,paint),0,d,0,30)
  if(rim){
   const o=build()
   for(let j=0;j<32;j++)o.box(j%2?aqua:milk,40*S(j*71.8),0,(b-a)*.45*C(j*12.25),1.6+S(j),.05,.23)
   bank.add(conform(o.bake(),c,d),0,d,-2.36,40,(m,v)=>{m.position.x=.72*S(v.tick*.016)})
  }
 }
 for(const [a,b,x,y] of c.onsen.streams){
  const o=build(),d=(a+b)/2
  for(let k=a;k<b;k+=2){
   const e=Math.min(b-k,2),u=x+(y-x)*(k+.5*e-a)/(b-a)
   o.box(k%4<2?0x18a7ba:0x129dae,u,.065,d-k-.5*e,10,.06,e+.002)
   for(const s of [-1,1]){
    o.box(aqua,u+4.76*s,.1,d-k-.5*e,.23,.06,e)
    if((k-a)%14===4)o.bar(milk,u,.153,d-k-1.56,u+2.8*s,.153,d-k+1,.52,.10)
   }
  }
  bank.add(conform(o.bake(),c,d),0,d,0,(b-a)/2)
 }
 for(const kind of ['ice','deep'])for(const [x,d,w,l] of c.patches[kind]){
  const a=build(),ice=kind==='ice'
  for(let j=-18;j<18;j++){
   const t=(j+.5)/18
   a.box(ice?(j%3?0x73dfef:0xb2fffe):(j%3?0x484886:0x5d55a1),0,.141,-t*l,2*w*Math.sqrt(1-t*t),.064,l/18+.01)
   if(j%3===0)a.orb(ice?milk:0xa690df,2*S(j),.24,-t*l,.72,.28,.84)
  }
  bank.add(conform(a.bake(),c,d),x,d,0,l)
 }
 for(const [d,x,w] of c.jumps){
  const a=build()
  for(let i=0;i<7;i++)a.box(i%2?red:0xf04e25,0,.15,i+.5,w*2,.19,1)
  for(const z of [0,3])for(const s of [-1,1])a.bar(light,0,.29,z+.3,s*3.25,.29,z+2.6,.49,.16)
  bank.add(conform(a.bake(),c,d),x,d,0,10)
 }
 for(const q of c.onsen.tubs){
  const obj=kit.sculpt('goldTub')
  bank.add(obj,q.x,q.a,0,q.b-q.a+10,(m,v)=>{
   const d=Math.max(q.a,Math.min(q.b,v.bathDeck===q.a?v.d:q.a))
   m.position.set(c.onsen.tubX(q,d),c.grade(d)-.025,-d)
   m.rotation.x=Math.atan((c.grade(d+1)-c.grade(d-1))/2)
  })
  const a=build()
  for(let k=2;k<=36;k+=6)for(const s of [-1,1])a.bar(gold,0,.13,k,s*3,.13,k+3,.68,.14)
  bank.add(conform(a.bake(),c,q.a),q.x,q.a,0,39)
 }
 kit.dispose()
 return bank
}
export function sentoTraffic(T,c,lite,reduced){
 const kit=workshop(T,lite),node=new T.Group(),rows=[]
 const types=Object.fromEntries(['soapbar','rubberduck','towelcart','duckling'].map(k=>[k,kit.sculpt(k)]))
 for(const a of c.traffic){
  const n=Math.ceil(48/a.period)+1,g=new T.Group()
  for(let j=-n;j<=n;j++){
   const m=types[a.type==='rubberduck'&&a.d===641?'duckling':a.type].clone()
   m.rotation.y=a.type==='rubberduck'&&a.speed<0?pi:0;g.add(m)
  }
  node.add(g);rows.push({a,n,g})
 }
 kit.dispose()
 return {node,update(v){
  for(const {a,n,g} of rows){
   g.visible=a.d-v.d>=-a.l-1.06&&a.d-v.d<(lite?175:235)
   if(!g.visible)continue
   const x=a.phase+a.speed*v.tick/120
   g.children.forEach((m,i)=>{
    m.position.set(x+a.period*(i-n-Math.round(x/a.period)),a.base,-a.d)
    m.visible=Math.abs(m.position.x)<42+a.w
    if(!reduced&&a.type==='rubberduck')m.rotation.z=.045*S(v.tick*.043+i)
   })
  }
 },dispose(){rows.length=0}}
}
export function sentoWorld(T,lite,c,reduced){
 const bank=sceneBank(T,c,lite),{add}=bank,kit=workshop(T,lite),{build,sculpt}=kit
 const beams=0x762b21,wood=0xba6139,slate=0x273b60
 const lantern=sculpt('lantern'),duck=sculpt('rubberduck'),baby=sculpt('duckling'),bottle=sculpt('milk')
 function lightPost(b,x,y,z){
  b.box(slate,x,y,z,1.68,4.68,1.5)
  b.box(light,x,y,z,1.76,3.91,1.6)
  for(const a of [-1,1])b.box(ink,x+a*.72,y,z, .09,4,1.72)
 }
 const titles={73:'湯船に注意',401:'ふちを走ろう',692:'左右のふちへ',924:'湯船に注意',1270:'金の桶に乗ろう',1784:'放水に注意',2054:'蒸気をよけよう',2310:'左右のふちへ',2610:'金の桶に乗ろう',3050:'赤い台で跳ぼう',3300:'ゴール'}
 for(const [d0,title] of Object.entries(titles)){
  const d=Number(d0),b=build(),sky=d>=2310,colour=d===1784||d===2054?wine:sky?plum:indigo
  for(const o of c.obstacles.filter(q=>q.d===d)){
   const {w,x}=o
   b.box(beams,x,5.8,0,2*w,11.6,3.2)
   const n=Math.max(1,Math.round(w/2.6))
   for(let i=0;i<n;i++){
    const u=x+w*((i+.5)*2/n-1)
    b.box(colour,u,6.34,1.61,2*w/n-.13,10.6,.16)
    b.box(cream,u,2.06,1.71,2*w/n-.13,.19,.12)
    if(!lite)b.box(gold,u,2.47,1.7,2*w/n-.13,.09,.12)
    if(n%2&&i===(n-1)/2||n%2===0&&(i===0||i===n-1)){
     const r=Math.min(1.68,.79*w/n)
     b.box(milk,u,6.54,1.8,r*1.95,.29,.13)
     for(const k of [-1,0,1])b.bar(milk,u+k*r*.61,7,1.8,u+(k*.61+.2)*r,8.24,1.8,.24,.13)
    }
   }
   for(const s of [-1,1]){
    b.box(wood,x+s*(w-.27),5.84,1.6,.56,11.65,.67)
    b.box(gold,x+s*(w-.27),1,1.6,.64,.7,.76)
   }
  }
  b.box(beams,0,12.25,0,92,1.5,4)
  b.box(ink,0,13.34,0,94,.8,6.6)
  b.box(gold,0,13.8,0,94,.22,6.66)
  b.box(slate,0,14.4,0,91,1,3.6)
  for(const k of [-1,1])b.bar(slate,43*k,13.48,0,48*k,15.15,0,1.3,6.5)
  const breadth=Math.max(24,title.length*5.23+3)
  b.box(beams,0,16.55,2.88,breadth+1.5,8.4,1)
  b.box(light,0,16.55,3.43,breadth,7.45,.24)

  const doors=c.obstacles.filter(q=>q.d===d)
  for(let i=1;i<doors.length;i++){
   const x=(doors[i-1].x+doors[i-1].w+doors[i].x-doors[i].w)/2
   for(const j of [-1,1])b.bar(aqua,x,11.5,2.2,x+2*j,12.8,2.2,.55,.34)
  }
  add(roadSign(T,b.bake(),title,16.55,3.65,breadth-.48,7.02),0,d,0,16,(o,v)=>{o.visible=v.d<d+2.66})
  for(const side of [-1,1]){
   const l=lantern.clone();l.scale.setScalar(1.74);add(l,side*(breadth/2+4.2),d-3,15.6,15)
  }
  if([73,692,2310,3300].includes(d)){
   const friend=(d===692?baby:duck).clone();friend.scale.setScalar(3.1);friend.rotation.y=-1.07
   add(friend,-28,d,14.9,15)
  }
 }
 for(const o of c.obstacles.filter(q=>!titles[q.d])){
  const b=build(),w=o.w,h=o.h
  b.box(o.type==='lockerPillar'?cedar:milk,0,h*.5,0,w*2,h,4.8)
  for(let i=-w+1;i<w;i+=2)for(let j=1;j<=5;j+=2){
   b.box(o.type==='lockerPillar'?wood:j===3?lake:0x9ccfd9,i,j,2.42,1.88,j===5?1.25:1.89,.16)
   if(o.type==='lockerPillar')b.box(gold,i+.56,j,2.57,.34,.21,.18)
  }
  if(o.type==='faucetWall'){
   for(const k of [-1,1]){
    b.round(k<0?red:indigo,k*2.22,3.5,2.63,1.56,.71,1.56,0,pi/2)
    b.bar(milk,k*2.22-.36,3.5,3.11,k*2.22+.36,3.5,3.11,.18)
   }
   b.round(slate,0,3,2.76,1.29,1.22,1.29,0,pi/2)
   b.round(0x6a8592,0,2.34,3.26,1.1,2.21,1.1)
   b.round(cream,0,1.32,3.26,1.31,.32,1.31)
  }
  add(b.bake(),o.x,o.d,0,8)
 }
 // Recessed wash stations, kiln, then cedar roofs, glowing windows and snow.
 for(let d=-5;d<3410;d+=48){
  const b=build(),out=d>=2320,sauna=d>1770&&!out
  for(const s of [-1,1]){
   if(!out){
    b.box(sauna?wood:0xa5d5d7,45*s,13,0,4,54,48.1)
    b.box(sauna?cedar:indigo,43*s,1,0,.52,3.4,48.1)
    b.box(ink,43*s,17.2,0,1,1.8,48)
    b.box(cedar,43*s,13,-22,2.1,36,2.3)
    for(let j=-16;j<=16;j+=16){
     b.box(sauna?0x6d3427:cream,43*s,9.4,j,1,11.8,13)
     b.box(sauna?0xd05f29:0x5f9ead,42.82*s,9.4,j,1,10,11.62)
     for(const k of [-1,1])b.box(sauna?light:pearl,42.7*s,9.4,j+3.7*k,1.1,10,.4)
    }
    lightPost(b,42.98*s,13,-22)
    for(let j=-20;j<=20;j+=8)b.box(sauna?beams:0x447988,s*43,27,j,1,19,.33)
   }else{
    b.box(slate,s*44,0,0,3,11,48.1)
    b.box(cream,s*44,5.64,0,3.35,.52,48.1)
    for(let k=-17;k<=17;k+=12){
     const h=13+9*C(d*31+k)
     for(let i=0;i<3;i++){
      b.put(new T.ConeGeometry(7-i*1.46,h*.8,7),i===2?0x2f667f:0x1a475c,s*(54+4*S(k)),h*(.42+i*.29),k)
      b.put(new T.ConeGeometry((7-i*1.46)*.88,h*.76,7),i===2?milk:0xbbd9ed,s*(54+4*S(k)),h*(.42+i*.29)+1.25,k)
     }
     b.orb(0x38567c,48*s,.25,k,9,10,11)
     b.orb(milk,48*s,4.3,k,8,3,9)
    }
    b.box(beams,43.5*s,5,0,1.1,13,1.1)
    lightPost(b,43.5*s,12,0)
   }
  }
  if(!out){
   b.box(sauna?0x572a24:0x214866,0,36,0,94,1,48.1)
   b.box(cedar,0,33,0,94,2.2,2)
   for(let k=-32;k<=32;k+=16)b.box(sauna?light:pearl,k,35,0,1.7,.29,48.2)
  }
  add(conform(b.bake(),c,d),0,d,0,31)
 }
 // The far side of the pool has an original Fuji-and-sun tile mural.
 const mural=build()
 mural.box(0x6dc2d4,0,15,0,86,26,.86)
 mural.round(0xff6849,-18,17,.63,17,.5,17,0,pi/2)
 for(let i=0;i<25;i++){
  const w=30-i*.956
  mural.box(i>17?pearl:indigo,6,4+i*.8,1,w*2,.82,.36)
  if(i>=13&&i<18)for(let j=-2;j<=2;j++)mural.box(pearl,6+j*3.39,4+i*.8,1.25,1+(i-13)*.58,.81,.28)
 }
 for(let j=0;j<6;j++)for(let i=0;i<12;i++)mural.orb(j%2?0x107499:0x0a5887,7.76*i-42+(j%2)*3,6-j,1.6+j*.21,9,2.85,.5)
 for(let j=-40;j<=40;j+=4)mural.box(0x89b8cf,j,15,1.6,.06,26,.09)
 const fuji=mural.bake()
 for(const d of [73,924,1270]){
  const m=fuji.clone();m.scale.y=.62;add(m,0,d+5,14.45,8)
 }
 for(const d of [1034,1130,1504,1564,2800,2883]){
  const m=(d%3?baby:duck).clone(),s=d===1034?4.4:2.3
  m.scale.setScalar(s);m.rotation.y=d%3?-.84:-2.32
  add(m,d===1504?17:d===1564?-13:d===2800?-14:d===2883?11:0,d,-2.5,13,(o,v)=>{if(!reduced)o.position.y=c.grade(d)-2.56+.21*S(v.tick*.024+d)})
 }
 for(const d of [401,1784,3050])for(const t of [-1,1]){
  const m=bottle.clone();m.scale.setScalar(2.54);add(m,29*t,d,14.97,9)
 }
 const {pulse,heat}=c.onsen
 for(const j of c.onsen.jets){
  const [d,s,,,lo,hi]=j,centre=(lo+hi)/2,b=build(),x=-s*43.7
  b.round(ink,x,5.3,0,1.4,14,1.4)
  b.round(slate,x,7,0,3.7,2.8,3.7,0,pi/2)
  b.round(gold,x+s*1.52,7,0,3.11,.72,3.11,0,pi/2)
  for(let k=lo+1;k<hi;k+=2)for(let z=-14;z<=14;z+=28)b.box(indigo,k,.16,z,2,.1,.5)
  add(conform(b.bake(),c,d),0,d,0,19)
  const jet=build()
  for(let i=0;i<(lite?12:27);i++){
   const z=14*S(i*12.22),h=.56+.29*C(i*7)
   jet.bar(i%3?0x6ae6fb:pearl,x,7,0,x+s*4,.66,z*.33,.15);jet.bar(aqua,x+s*4,.66,z*.33,centre,h,z,.15)
   jet.bar(i%4?aqua:milk,centre,h,z,x+s*(hi-lo),.47,z,.17)
  }
  add(conform(jet.bake(),c,d),0,d,0,15,(m,v)=>{const u=pulse(j,v.tick).strength;m.visible=u>0&&v.d<d+14;m.scale.y=1})
  for(const col of [light,red,indigo]){
   const a=build()
   for(let k=lo+4;k<hi;k+=9)for(const t of [-1,1])a.bar(col,k+2*s,.206,0,k-2*s,.206,3*t,.65,.16)
   add(conform(a.bake(),c,d),0,d,0,18,(m,v)=>{const u=pulse(j,v.tick);m.visible=col===(u.strength?red:u.warn?light:indigo)})
  }
 }
 for(const q of c.onsen.vents){
  const [d,x]=q
  const a=build()
  for(let k=-11;k<=11;k+=2)a.box(ink,0,.1,k,14,.12,1.5)
  for(const s of [-1,1])a.box(red,s*6.92,.16,0,.56,.16,24)
  add(conform(a.bake(),c,d),x,d,0,15)
  const vapour=build()
  for(let j=0;j<22;j++)vapour.orb(cream,5.9*S(j*8),1+j%6,10*C(j),1.6+(j%3),3.7,1.97)
  const cloud=vapour.bake();cloud.material.transparent=true;cloud.material.depthWrite=false
  add(cloud,x,d,0,17,(m,v)=>{
   const h=heat(q,v.tick)
   m.visible=h.steam>0;m.material.opacity=(reduced?.085:.18)*h.steam;m.position.y=c.grade(d)+1+(reduced?0:.76*S(v.tick*.065))
  })
  for(const col of [red,gold]){
   const b=build()
   for(let k=-10;k<=10;k+=2)b.box(col,0,.18,k,14,.08,.59)
   add(conform(b.bake(),c,d),x,d,0,15,(m,v)=>{const h=heat(q,v.tick);m.visible=col===red?!!h.steam:h.warn})
  }
 }
 const skyMoon=build()
 skyMoon.round(light,0,0,0,37,2,37,0,pi/2)
 for(let i=0;i<32;i++)skyMoon.orb(milk,87*S(i*27),33*C(i*56),0,.67,.67,.67)
 const luna=skyMoon.bake();luna.material.fog=false
 add(luna,0,2850,0,680,(o,v)=>{
  o.visible=v.d>2250;o.position.set(25+v.x*.57,c.grade(v.d)+42,-v.d-155)
 })
 const summit=build()
 for(let i=-5;i<=5;i++){
  const h=43+15*S(i*831)
  summit.put(new T.ConeGeometry(46,h,8),0x354577,i*38,-8,-Math.abs(i%2)*27)
  summit.put(new T.ConeGeometry(12,h*.26,8),0xb0c8ef,i*38,-8+h*.38,-Math.abs(i%2)*27)
 }
 add(summit.bake(),0,2850,0,710,(o,v)=>{o.visible=v.d>2240;o.position.set(0,c.grade(v.d),-v.d-143)})
 kit.dispose()
 const glacial=new T.Color(0xb0ddea),hot=new T.Color(0xd8875b),night=new T.Color(0x283567),smooth=T.MathUtils.smoothstep
 return {...bank,instances:bank.items.length,atmosphere(v,scene,hemi,sun){
  const a=smooth(v.d,1720,1810)*(1-smooth(v.d,2210,2320)),n=smooth(v.d,2210,2320)
  scene.fog.color.copy(glacial).lerp(hot,a).lerp(night,n)
  scene.fog.near=48-19*a;scene.fog.far=(lite?248:296)-92*a
  hemi.intensity=1.74-.32*n-.24*a;sun.intensity=1.99-.27*n
 }}
}
