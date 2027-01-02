import {roadSign} from './wayfinding.mjs?v=26'
import {pieces} from './pieces.mjs?v=26'
import {convoys,rowDistance,trainX,heat,swing,merging} from '../engine/voyage.mjs?v=26'
import {ink,milk,red,cream,light,teal,coal,gold,leaf,cedar,amber} from './yuProps.mjs?v=18'
const C=Math.cos,S=Math.sin,P=Math.PI,blue=0x16ebff,pink=0xff3d9d,hot=0xff6927,dark=0x171734,steel=0x5d779d
// Track, accent, atmosphere and signs are intentionally different for each destination.
const palette={
 13:[0x493645,0x3a2839,0xff6433,0x792536,'黒い岩の上へ'],
 14:[0x141e52,0x202e65,blue,0x221653,'次の印をふもう'],
 15:[0x4e4685,0x423c78,0xffcf64,0x1d1850,'金の屋根へ'],
 16:[0x384765,0x3d4d63,0xa9f8e3,0xdc8c75,'前から車が来る！'],
 17:[0xdba16b,0xe4ad76,0x22bca5,0xffdab2,'机をよけよう'],
 18:[0xf5f1dd,0xd9ede7,0xff5537,0xbddeeb,'果物を集めよう'],
 20:[0x974632,0xbc5c3d,0xffde69,0x8a3d54,'目玉焼きで跳ぼう']}
export const voyageFog=i=>palette[i][3]
function bank(T,c,lite){
 const group=new T.Group(),items=[]
 function add(m,x,d,h=0,r=8,fn){
  m.position.set(x,c.grade(d)+h,-d);group.add(m);items.push({m,d,r,fn});return m
 }
 return {group,add,update(v){
  for(const p of items){
   p.m.visible=p.d+p.r>=v.d-16&&p.d-p.r<=v.d+(lite?185:275)
   if(p.m.visible&&p.fn)p.fn(p.m,v)
  }
 },dispose(){items.length=0}}
}
function conform(m,c,d){
 const g=m.geometry,p=g.attributes.position
 for(let j=0;j<p.count;j++)p.setY(j,p.getY(j)+c.grade(d-p.getZ(j))-c.grade(d))
 g.computeVertexNormals();g.computeBoundingSphere();return m
}
export function routeFloor(T,lite,c,reduced){
 const db=bank(T,c,lite),{add}=db,id=c.id,m=c.voyage,k=pieces(T,lite),{build,model}=k,[p1,p2,edge]=palette[id]
 const bounds=[...new Set([-60,...c.bridges.flatMap(a=>[a.d0,a.d1]),c.goal+64])].sort((a,b)=>a-b)
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.43})
 for(let h=1;h<bounds.length;h++)for(let a=bounds[h-1];a<bounds[h];a+=54){
  const b=Math.min(a+54,bounds[h]),mid=(a+b)/2,zone=c.bridges.find(j=>j.d0<mid&&j.d1>mid)
  const g=new T.BufferGeometry(),pos=[],col=[],idx=[],paint=new T.Color()
  function quad(x,y,u,v,f,t,co,height=0,mult=1){
   const n=pos.length/3
   paint.setHex(co).multiplyScalar(mult)
   for(const [p,d] of [[x,f],[y,f],[u,t],[v,t]]){pos.push(p,c.grade(d)-c.grade(mid)+height,mid-d);col.push(paint.r,paint.g,paint.b)}
   idx.push(n,n+1,n+2,n+2,n+1,n+3)
  }
  const steps=Math.ceil((b-a)/(id===18?3:2.25))
  for(let j=0;j<steps;j++){
   const f=a+(b-a)*j/steps,t=a+(b-a)*(j+1)/steps
   if(zone&&id===13)for(let x=-46;x<46;x+=3)quad(x,x+3,x,x+3,f,t,S(x*.41+f*.29)+C(x*.25-f*.53)>1.25?0xffdd54:0xff4111,-.64,1.14+.17*C(x*.25+f))
   if(zone&&id===20)quad(-48,48,-48,48,f,t,0x411929,-9)
   for(const [l,r,L=l,R=r] of zone?.spans||[[-42,42]]){
    const a0=zone?(f-zone.d0)/(zone.d1-zone.d0):0,a1=zone?(t-zone.d0)/(zone.d1-zone.d0):0
    const x=l+(L-l)*a0,y=r+(R-r)*a0,u=l+(L-l)*a1,v=r+(R-r)*a1
    const N=Math.ceil((r-l)/({13:4,14:7,15:6,16:10,17:2.7,18:3,20:5}[id]))
    for(let n=0;n<N;n++){
     const line=n/N,z=(n+1)/N,start=x+line*(y-x),end=u+line*(v-u)
     const alt=id===13||id===18?(n+j)%2:n%2
     quad(start,x+z*(y-x),end,u+z*(v-u),f,t,alt?p1:p2,0,.965+.035*S(n*17+(id===17?0:j*6)))
     if(id!==16)quad(start,start+.062,end,end+.062,f,t,id===14?0x4857ca:id===15?0x7372cf:id===18?0x9fcbc6:id===17?0xa67f53:coal,.01)
    }
    if(id===18||id===14&&j%3===0)quad(x,y,x+(u-x)*.035,y+(v-y)*.035,f,f+(t-f)*.035,id===18?0xb4d6cf:0x6558be,.012)
    if(id===16&&j%4<2)for(let p=-36.4;p<=36.5;p+=5.6)if(p>x+2&&p<y-2)quad(p-.15,p+.15,p-.15,p+.15,f,t,cream,.02)
    if(id===15&&zone)for(const e of [-1.7,1.7])quad((x+y)/2+e,(x+y)/2+e+.33,(u+v)/2+e,(u+v)/2+e+.33,f,t,light,.04)
    for(const [p,q,s] of [[x,u,1],[y,v,-1]]){
     const stripe=(a,b,col,y)=>s>0?quad(p+a,p+b,q+a,q+b,f,t,col,y):quad(p-b,p-a,q-b,q-a,f,t,col,y)
     stripe(0,.85,id===13?(j%2?hot:amber):id===16?(j%4<2?red:milk):id===14&&s<0?pink:edge,.035)
     stripe(1.22,1.44,id===17?cream:edge,.039)
    }
   }
  }
  if(idx.length){for(const [n,u] of [['position',pos],['color',col]])g.setAttribute(n,new T.Float32BufferAttribute(u,3))
   g.setIndex(idx);g.computeVertexNormals();add(new T.Mesh(g,mat),0,mid,0,29)}
 }
 const bake=(o,d,x,r=14,fn)=>add(conform(o.bake(),c,d),x,d,0,r,fn)
 function chevron(o,y,z,w,col){for(const s of [-1,1])o.bar(col,0,y,z-2.1,s*w,y,z+1,.56,.15)}
 for(const [d,x] of c.landings||[]){
  const o=build()
  for(const z of [-4,-8,-12])chevron(o,.115,z,3.9,0x6affec)
  for(const s of [-1,1])o.box(light,s*4.5,.09,-2,1,.15,4)
  bake(o,d,x,17)
 }
 for(const [d,x,w] of c.jumps){
  if(m.pans?.includes(d)){
   const o=model('pan');o.scale.x=w/6.5;add(o,x,d,0,16,(obj,v)=>{const h=v.d-d;obj.rotation.x=Math.atan((c.grade(d+1)-c.grade(d-1))/2)+(h>0&&h<17&&!reduced&&Math.abs(v.x-x)<w+.5?.19*S(P*h/17):0)})
  }else{
   const a=build()
   for(let j=0;j<8;j++)a.box(j%2?red:0xf35523,0,.15,j+.48,w*2,.19,1)
   for(const z of [2,5.6])chevron(a,.31,z,w*.61,light)
   bake(a,d,x)
  }
 }
 for(const [x,d,w,l] of [...c.patches.ice,...c.patches.deep]){
  const a=build()
  for(let j=-18;j<18;j++){
   const t=(j+.5)/18
   a.box(id===20?gold:id===18?0x6b9485:0x89cbda,0,.085,-t*l,2*w*Math.sqrt(1-t*t),.073,l/18+.01)
   if(j%6===0)a.box(cream,w*.3,.135,-t*l,w*.43,.04,.37)
  }
  bake(a,d,x,l)
 }
 for(const q of m.tides||[]){
  const [d,x,w]=q
  for(const on of [false,true]){
   const a=build()
   for(let j=-10;j<=10;j++){
    a.box(on?j%3?red:hot:0x543338,0,.072,2*j,2*w,.12,2.02)
    if(j%4===0)for(const s of [-1,1])a.bar(on?gold:hot,s*w*.4,.17,j*2,s*w*.04,.17,j*2+2,.3,.13)
   }
   bake(a,d,x,24,(o,v)=>{o.visible=on===(heat(q,v.tick)>.58)})
  }
 }
 for(const [d,x] of m.cool||[]){
  const b=build();b.box(0x067392,0,.096,0,10,.16,16)
  for(let j=0;j<3;j++)b.bar(blue,-4*S(j*P/3),.25,-4*C(j*P/3),4*S(j*P/3),.25,4*C(j*P/3),.6,.17)
  bake(b,d,x)
 }
 for(const [a,b,u] of m.boosts||m.classes||[]){
  const o=build(),d=(a+b)/2,w=id===16?4:8
  for(let j=a;j<b;j+=3){
   const len=Math.min(3,b-j)
   o.box(id===16?0x096994:0x287067,0,.082,d-j-len/2,2*w,.087,len)
   if((j-a)%15===6)chevron(o,.18,d-j,w*.58,id===16?blue:light)
  }
  bake(o,d,u,(b-a)/2)
 }
 for(const q of m.trains||[]){
  const [a,b,x]=q
  const o=build()
  for(let j=4;j<39;j+=7)chevron(o,.12,j,4,gold)
  bake(o,a,x,43)
  add(model('roof'),x,a,0,b-a+10,(o,v)=>{
   const d=v.express===a?Math.min(b,Math.max(a,v.d)):a
   o.position.set(trainX(q,d),c.grade(d)-.01,-d)
   o.rotation.x=Math.atan((c.grade(d+1)-c.grade(d-1))/2)
  })
 }
 k.dispose();return db
}
export function routeTraffic(T,c,lite,reduced){
 const k=pieces(T,lite),node=new T.Group(),rows=[],lanes=[]
 for(const a of c.traffic){
  const n=Math.ceil(52/a.period)+1,g=new T.Group()
  for(let i=-n;i<=n;i++){
   const m=k.model(a.type)
   if(a.speed<0)m.scale.x=-1
   g.add(m)
  }
  node.add(g);rows.push({a,n,g})
 }
 for(const a of c.oncoming){
  const n=1+Math.floor((a.d1-a.d0+2*a.l+2.1)/a.spacing),g=new T.Group()
  for(let j=0;j<n;j++)g.add(k.model(a.type))
  node.add(g);lanes.push({a,g})
 }
 const signals=[]
 if(c.voyage.rush)for(const row of convoys(c)){
  const b=k.build()
  for(const [l,h] of row.holes){
   const x=(l+h)/2
   b.box(0x005968,x,5.92,0,6.5,4.8,.23)
   b.box(light,x,6.38,.2,.75,2.86,.2)
   for(const s of [-1,1])b.bar(light,x,4.37,.2,x+2*s,6.16,.2,.71,.21)
  }
  const mesh=b.bake();node.add(mesh);signals.push({mesh,row})
 }
 k.dispose()
 return {node,update(v){
  const far=lite?181:234
  for(const {a,n,g} of rows){
   g.visible=a.d-v.d>=-a.l-1.05&&a.d-v.d<far
   if(!g.visible)continue
   const x=a.phase+a.speed*v.tick/120
   g.children.forEach((o,j)=>{
    o.position.set(x+(j-n-Math.round(x/a.period))*a.period,a.base,-a.d)
    o.visible=Math.abs(o.position.x)<42+a.w
    if(!reduced&&a.type==='basketball')o.rotation.z=-o.position.x*.54
   })
  }
  for(const {mesh,row} of signals){
   const gap=rowDistance(row,v),d=v.d+gap
   mesh.visible=gap>8&&gap<=far&&d<=c.goal
   if(mesh.visible)mesh.position.set(0,c.grade(d),-d)
  }
  for(const {a,g} of lanes){
   g.visible=a.d1>=v.d-8&&a.d0<v.d+far
   if(!g.visible)continue
   const d0=a.phase-a.speed*v.tick/120,head=d0+Math.ceil((a.d0-a.l-1.05-d0)/a.spacing)*a.spacing
   if(head>v.d+far||head+(g.children.length-1)*a.spacing<v.d-a.l-1.05){g.visible=false;continue}
   g.children.forEach((o,j)=>{
    const d=head+j*a.spacing
    o.visible=d<=a.d1+a.l+1.05&&d-v.d<=far&&d>=v.d-a.l-1.05
    o.position.set(a.x,c.grade(d),-d);o.rotation.x=Math.atan((c.grade(d+1)-c.grade(d-1))/2)
   })
  }
 },dispose(){rows.length=0;lanes.length=0;signals.length=0}}
}
export function routeWorld(T,lite,c,reduced){
 const db=bank(T,c,lite),{add}=db,k=pieces(T,lite),{build,model}=k,m=c.voyage,id=c.id
 const [base,base2,accent,fog,titles]=palette[id],gates=new Map(),random=x=>Math.abs(S(x*318.3))
 const col=id===13?coal:id===14?dark:id===15?0x342759:id===16?steel:id===17?0x704237:id===18?0x187670:0x792536
 for(const o of c.obstacles){
  const {gate,w,x,d,h,l}=o
  const b=build()
  if(gate){
   if(!gates.has(d))gates.set(d,[])
   gates.get(d).push(o)
   b.box(col,0,h/2,0,2*w,h,2*l)
   for(const s of [-1,1]){
    b.box(accent,s*(w-.36),h/2,l,.56,h,.29)
    if(w>3)b.box(id===17?cream:base2,s*(w*.54),6,l+.08,w*.58,7,.23)
   }
   if(w>4&&id===20){b.round(gold,0,5,l+.23,6,.4,6,0,P/2);b.orb(cream,0,5,l+.54,4.71,4.71,.49)}
   if(id===16||id===18)for(let j=0;j<Math.max(1,w/2);j++)b.box(milk,-w+1+j*3.72,1,l+.17,.79,2.7,.25,-.58)
   if(id===13)for(let j=-w+2;j<w;j+=4)b.put(new T.ConeGeometry(1.91,5+random(j)*7,5),0x492639,j,11,l*.25)
  }else if(id===13){
   for(let j=-w+1.4;j<w;j+=2.8){const H=5.1+1.75*random(j+d);b.put(new T.CylinderGeometry(1.57,1.72,H,6),coal,j,H/2,0);b.round(hot,j,H*.76,0,3.16,.36,3.16)}
  }else if(id===17){
   if(l>30){
    b.box(cedar,0,6,0,2*w,14,l*2);b.box(cream,0,10,l,2*w,5,.12)
    for(let j=-l+7;j<l;j+=12)for(const s of [-1,1]){
     b.box(0x83b8c8,s*w,8,j,.15,6.2,10.46);b.box(milk,s*(w+.1),8,j,.18,6.33,.21)
    }
   }else{
    const n=Math.ceil(2*w/6),unit=2*w/n
    for(let j=0;j<n;j++){
     const u=-w+unit*(j+.5)
     b.box(cedar,u,h*.58,0,unit-.06,h*.66,2*l)
     b.box(cream,u,h-.22,0,unit-.04,.44,2*l)
     for(const s of [-1,1])b.box(ink,u+s*(unit*.5-.35),h*.2,0,.44,h*.4,2*l)
     if(h<5)for(const s of [-1,1])b.bar(milk,u,h*.76,l+.15,u+1.6*s,h*.46,l+.15,.33,.19)
    }
   }
  }else if(id===18){
   b.box(0x388890,0,h*.5,0,2*w,h,2*l)
   for(const s of [-1,1])for(let j=-l+2;j<l;j+=4)for(let r=0;r<3;r++){
    b.box([red,gold,leaf,cream,0x126fc7][Math.abs(Math.floor(j/4)+r)%5],s*w,r*1.86+1,j,.3,1.48,3.73)
    b.box(cream,s*w,r*1.86+.18,j,.71,.24,4)
   }
   b.box(red,0,4,l+.1,2*w,4,.33);for(let j=-w+1;j<w-.75;j+=2.5)b.box(cream,j,4,l+.31,.53,2.7,.17,-.38)
  }else if(id===20){
   b.box(cedar,0,h*.5,0,2*w,h,2*l)
   for(let j=-w+1;j<w;j+=3)b.box(0xbf6d36,j,h*.5,l,1.86,h,.1)
   for(const s of [-1,1])b.round(s>0?red:leaf,s*w*.48,h+.66,0,Math.min(4,w),1.49,Math.min(4,w))
  }else{
   b.box(col,0,h/2,0,2*w,h,2*l)
   for(let j=-w+1;j<w;j+=2.8)b.box(id===16?red:accent,j,3,l+.07,.67,4,.19,-.29)
   for(const s of [-1,1])b.box(accent,s*(w-.15),5.7,0,.4,.36,l*2)
  }
  add(l>5?conform(b.bake(),c,d):b.bake(),x,d,0,l+2,(o,v)=>{if(v.d>d+l+1.06)o.visible=false})
 }
 for(const [d,row]of gates){
  const b=build(),title=d>c.goal-66?'ゴール':d===m.checkout?'３種類で中央へ':titles,color=id===16?0x106d58:id===17?0x224f47:id===18?red:col
  b.box(col,0,11.6,0,88,1.81,3.58)
  b.box(accent,0,12.59,0,89,.44,3.83)
  for(let j=1;j<row.length;j++){
   const x=(row[j-1].x+row[j-1].w+row[j].x-row[j].w)/2
   if(d===m.checkout&&Math.abs(x)<1)continue
   b.box(0x005565,x,10.4,2.03,6,4,.22)
   b.box(milk,x,10.85,2.24,.64,2.42,.26)
   for(const s of [-1,1])b.bar(milk,x,9.23,2.24,x+1.65*s,10.65,2.24,.65,.28)
  }
  const W=Math.max(title.length*4.51,23)
  b.box(accent,0,15.54,1.6,W+1,6.95,1.2)
  b.box(color,0,15.54,2.27,W,6.38,.45)
  add(roadSign(T,b.bake(),title,15.54,2.55,W,6.3),0,d,0,10,(o,v)=>{o.visible=v.d<d+3})
 }
 // Conditions and previews come from the same per-run state as collision checks.
 for(const [p,q,s,f] of m.switches||[]){
  for(const side of [-1,1]){
   const key=side*s,door=key*f,color=key<0?blue:pink
   function glyph(b,y,z,horizontal){
    const line=(a,h,e,u)=>horizontal?b.bar(milk,a,y,z-h,e,y,z-u,.63,.14):b.bar(milk,a,y+h,z,e,y+u,z,.63,.24)
    if((horizontal?key:door)<0){line(0,3,-3,-2);line(0,3,3,-2);line(-3,-2,3,-2)}
    else for(const j of [-1,1]){line(j*2.6,-2.6,j*2.6,2.6);line(-2.6,j*2.6,2.6,j*2.6)}
   }
   const a=build();a.box(color,0,.09,0,14,.17,20);a.box(col,0,.21,0,11,.08,14);glyph(a,.35,0,true)
   add(conform(a.bake(),c,p),side*20,p,0,12)
   const b=build()
   for(let j=1;j<10;j++)b.box(door<0?blue:pink,0,j,0,17,.55,.51)
   b.box(col,0,5,.51,8,8,.44);glyph(b,5,.83,false)
   add(b.bake(),side*21.5,q,0,5,(o,v)=>{o.position.y=c.grade(q)+(v.source===p&&v.code===door?10.5:0);if(v.d>q+2.05)o.visible=false})
  }
  const a=build()
  for(const j of [-1,1])a.bar(red,-3,5+j*3,2,3,5-j*3,2,.96,.29)
  add(a.bake(),0,q,0,5,(o,v)=>{o.visible=v.d<q+2})
 }
 for(const [d,x,v] of m.fruit||[]){
  const b=build();b.ring(gold,0,2.33,0,3.89,.21,0)
  const obj=new T.Group();obj.add(b.bake(),model('fruit'+v))
  add(obj,x,d,0,7,(o,r)=>{o.visible=r.d<=d+4&&!(r.d>=d-4&&Math.abs(r.x-x)<5);if(!reduced)o.rotation.y=.33*S(r.tick*.028)})
 }
 if(m.checkout){
  const ok=build()
  for(const j of [-1,1])ok.bar(milk,0,9,2,2.2*j,11,2,.85,.32)
  add(ok.bake(),0,m.checkout,0,5,(o,v)=>{o.visible=v.cart===7&&v.d<m.checkout+2})
  const a=build();a.box(red,0,4,0,18,8,.91)
  for(const s of [-1,1])a.bar(milk,-3,4+3*s,1,3,4-3*s,1,.87,.28)
  add(a.bake(),0,m.checkout,0,6,(o,v)=>{o.visible=v.cart!==7&&v.d<=m.checkout+2.7})
 }
 for(const a of m.merges||[]){
  const group=new T.Group(),car=model('sedan')
  group.add(car)
  const b=build();b.orb(amber,0,1.32,3.39,.92,.64,.35)
  const indicator=b.bake();group.add(indicator)
  add(group,0,a[0],0,28,(o,v)=>{
   const p=merging(a,v.tick),s=Math.sign(a[2]-a[1])*p.signal
   o.position.set(p.x,c.grade(p.d),-p.d)
   indicator.position.x=1.62*s;indicator.visible=s!==0&&(reduced||v.tick%53<37)
   o.visible=p.d>v.d-4.35
  })
 }
 for(const a of m.swings||m.rollers||[]){
  const b=build()
  if(m.swings){
   b.orb(gold,0,2.68,0,5.2,5.2,5.12);b.ring(cedar,0,2.68,0,2.47,.19,0)
   const h=build();h.round(cedar,0,16,0,10.5,1.6,10.5,0,P/2);h.round(cream,0,16,.84,9.63,.5,9.63,0,P/2)
   for(let j=0;j<12;j++)h.box(ink,4*S(j*P/6),16+4*C(j*P/6),1.19,.28,.71,.24,-j*P/6)
   h.bar(ink,0,16,1.25,0,19.4,1.25,.33);h.bar(ink,0,16,1.25,2.4,16,1.25,.34)
   add(h.bake(),a[1],a[0],0,10)
   const e=build();e.box(cedar,0,0,0,.42,1,.48)
   add(e.bake(),a[1],a[0],0,6,(o,v)=>{
    const off=swing(a,v.tick)-a[1]
    o.position.x=a[1]+off/2;o.position.y=c.grade(a[0])+9.36;o.rotation.z=Math.atan2(off,13.3);o.scale.y=Math.hypot(off,13.3);o.visible=v.d<a[0]+3.6
   })
  }else{
   b.round(0xf1b961,0,1.94,0,3.71,9.57,3.71,P/2)
   b.round(cedar,0,1.94,0,1.3,12,1.3,P/2)
   for(const s of [-1,1])b.round(red,4.2*s,1.94,0,3.78,.33,3.78,P/2)
  }
  add(b.bake(),0,a[0],0,6,(o,v)=>{o.position.x=swing(a,v.tick);o.visible=v.d<a[0]+(m.swings?3.6:3.2)})
 }
 // Each district gets a different horizon, skyline and foreground.
 function scenePanel(seed){
  const b=build()
  for(const s of [-1,1]){
   if(id===13){
    b.box(0xe53e0c,s*65,-4,0,46,2,62)
    for(let j=0;j<7;j++){
     const x=s*(49+j%3*7),z=j*9-27,h=10+39*random(j+seed+s*48)
     b.put(new T.CylinderGeometry(4,9,h,6),j%2?0x362034:0x582636,x,h*.37,z)
     b.put(new T.CylinderGeometry(4.44,4.63,1.28,6),hot,x,h*.79,z)
     b.bar(amber,x,0,z+6,x,h*.7,z+4,.45)
     if(j%3===0)b.put(new T.ConeGeometry(8,23,5),0xc52630,x,h*.8,z)
    }
   }else if(id===14){
    for(let j=0;j<6;j++){
     const x=s*(53+12*random(seed+j)),z=j*10-25,h=17+53*random(j*71+seed+s)
     b.box(j%2?0x212059:dark,x,h/2-7,z,16,h+14,10)
     b.box(j%2?blue:pink,x-s*8,h/2,z,.44,h,.57)
     for(let n=1;n<h/4;n+=2)b.box(n%3?0x3543ad:blue,x-s*8,n*4,z,.36,.5,7)
    }
    for(const t of [0,10,23])b.box(s<0?blue:pink,s*43,t+.37,0,.47,.54,60.4)
    b.bar(pink,s*43,23,-20,s*29,38,-20,.92)
   }else if(id===15){
    for(let j=0;j<(lite?21:50);j++){
     const x=(random(j+8+seed)*137+43)*s,y=-34+random(j*5+seed)*125
     const z=60*(random(j*13+seed)-.5)
     b.box(j%3?light:blue,x,y,z,.64,.62,.63)
     if(j%11===0){b.box(milk,x,y,z,2.85,.27,.27);b.box(milk,x,y,z,.33,3.84,.33)}
    }
   }else if(id===16){
    b.box(steel,s*42.5,.85,0,1.37,2.6,60.2)
    b.box(light,42.5*s,2.18,0,1.41,.24,60.2)
    b.box(0x25587b,s*93,-10,0,101,.46,60.4)
    b.bar(steel,s*43,0,0,s*43,15,0,.49);b.bar(steel,s*43,15,0,s*37,16,0,.54);b.box(light,37*s,15.67,0,3,.32,1)
    for(let j=0;j<5;j++){
     const x=(70+28*random(j+seed))*s,h=26+55*random(j*37+seed)
     b.box(steel,x,h/2-8,j*12-24,17,h,12)
     for(let y=9;y<h-8;y+=5)b.box(j%2?light:blue,x,y,j*12-17.95,13,.78,.2)
    }
   }else if(id===17){
    b.box(cream,44*s,12,0,3.8,39,60.15)
    b.box(cedar,42.38*s,1,0,1.12,4.5,60.15)
    for(let j=-24;j<=24;j+=12){
     b.box(s<0?0x9adaf5:0x276356,42.3*s,9,j,.69,9.82,10.5)
     if(s<0)for(const y of [7,12])b.box(milk,42*s,y,j,.54,.33,10.5)
     else b.box(cedar,42*s,4,j,.75,.87,10.8)
    }
   }else if(id===18){
    b.box(teal,44*s,6,0,3,22,60.2)
    for(let j=0;j<6;j++){
     b.box(milk,42.64*s,2.2*j,0,1.04,.26,60.2)
     for(let q=-28;q<30;q+=4)b.box([gold,leaf,red,amber,cream,0x3860bf][Math.floor(random(j*6+q+seed)*5.99)],42.62*s,2.2*j+1.1,q,1,1.9,3.63)
    }
    for(let j=-15;j<=15;j+=30){b.box(red,s*37,18,j,10,7,.5);for(let u=-1;u<=1;u++)b.orb([leaf,amber,cream][u+1],s*37+u*2.7,18,j+.36,2.3,2.3,.45)}
   }else{
    b.box(0x321c2a,s*65,-7,0,46,3,60.13)
    b.box(cedar,s*61,2,0,32,13,59)
    b.box(cream,s*61,8.8,0,33,1,59.72)
    if(seed%2){
     b.round(steel,s*57,15,0,22,12,22);b.round(ink,s*57,20,0,23,2.2,23)
     b.round(red,s*57,21.3,0,21.8,.53,21.8);b.round(cream,s*57,12,0,22.46,.9,22.46)
     for(let j=0;j<6;j++)b.orb(gold,s*57+5*S(j),21,6*C(j),5,4,4)
    }else{
     for(let j=-1;j<=1;j++){const x=s*54,z=j*17;b.round(j+1?red:gold,x,18,z,10,17,10);b.round(milk,x,26,z,7,6,7);b.round(cream,x,18,z,10.13,9,10.13);b.round(leaf,x,30,z,3,3,3)}
    }
    b.box(0x432136,s*75,24,0,3,72,60.2)
   }
  }
  if(id===17||id===18||id===20){
   b.box(id===20?0x4d283a:0xe3e1d6,0,31,0,132,2,60.14)
   for(const x of [-24,0,24]){b.box(id===20?light:milk,x,29.42,0,3,.46,47);b.box(col,x,29.86,0,3.29,.46,48)}
   b.box(col,0,28,27,96,1.8,1.5)
  }
  return b.bake()
 }
 for(let d=-20;d<c.goal+100;d+=60){
  const obj=scenePanel((d+20)/60+1)
  add(id===15?obj:conform(obj,c,d),0,d,0,42)
 }
 if(id===13)for(const [a,s] of [[231,1],[937,-1],[1587,1],[2355,-1],[2848,1]]){
  const dragon=model('lavadragon');dragon.scale.setScalar(3.7);dragon.rotation.y=-s*.32
  add(dragon,s*23,a,21,34,(o,v)=>{if(!reduced)o.position.y=c.grade(a)+22+3*S(v.tick*.02)})
 }
 if(id===14)for(let j=0;j<9;j++){
  const b=build()
  for(let n=0;n<4;n++){
   b.ring(n%2?pink:blue,0,0,n*6,43+n*1.7,.36,0)
  }
  add(b.bake(),0,165+353*j,0,36)
 }
 if(id===15)for(const [d,x] of m.orbits){
  const b=build();b.orb(d%2?0x905ed5:0x3a86ca,0,0,0,42,42,42)
  for(let j=0;j<3;j++)b.ring(j%2?0xf497c0:gold,0,0,0,27+j*3,1.1).rotation.set(1.25,0,.36)
  add(b.bake(),x,d,39,38)
 }
 if(id===16)for(const d of [832,1537,2530]){
  const b=build()
  for(const s of [-1,1]){
   b.box(red,s*44,32,0,3,80,4)
   for(let j=1;j<=7;j++)for(const t of [-1,1])b.bar(milk,s*44,72-3*j,0,s*44,1,t*17*j,.34)
  }
  b.box(red,0,54,0,91,4,4)
  add(b.bake(),0,d,0,125)
 }
 if(id===20)for(const d of [136,916,1550,2164,2756,3105]){
  const b=build()
  for(const s of [-1,1]){
   b.round(gold,33*s,23,0,12,1,12);b.orb(light,33*s,22,0,7,4,7);b.round(coal,s*33,27,0,.49,8,.49)
  }
  add(b.bake(),0,d,0,12)
 }
 k.dispose()
 return {...db,instances:db.group.children.length}
}
