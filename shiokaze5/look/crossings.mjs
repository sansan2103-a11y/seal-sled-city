import {combine} from './batch.mjs'
import {deltaX} from '../engine/course.mjs?v=23'
function vehicle(T,a){
 const o=new T.Group(),g=new T.BoxGeometry(),mats=new Map()
 function box(color,x,y,z,w,h,d,angle=0){
   if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color}))
   const b=new T.Mesh(g,mats.get(color));b.position.set(x,y,z);b.scale.set(w,h,d);b.rotation.z=angle;o.add(b)
 }
 const {w,l,h}=a,tram=a.type==='tram',plow=a.type==='plow'
 const red=tram?0xc42a31:plow?0xff731e:0xffbd22,white=0xffefc9,blue=0x172947,glass=0x245282,lamp=0xffd07b
 box(blue,0,.35,0,2*w-.4,.53,2*l-.23)
 if(tram){
  box(red,0,1.77,0,2*w,2.71,2*l)
  box(white,0,2.38,0,2*w+.025,1.68,2*l+.04)
  box(white,0,.94,0,2*w+.04,.14,2*l+.05)
  box(blue,0,3.26,0,2*w+.06,.26,2*l+.03)
  box(white,0,3.42,0,2*w-.34,.15,2*l)
  for(let j=-5;j<=5;j++){
   const x=j*1.4
   if(Math.abs(j)===4){
    box(blue,x,1.72,l+.05,1.32,2.69,.07)
    for(let side of [-1,1])box(glass,x+.305*side,2.26,l+.11,.51,1.33,.06)
   }else{
    box(blue,x,2.26,l+.04,1.28,1.32,.1)
    box(j%3===0?glass:lamp,x,2.26,l+.11,1.12,1.11,.06)
    box(blue,x,2.63,l+.15,1.14,.075,.04)
   }
  }
 }else{
  box(red,0,.78,0,w*2,plow?1.27:.77,l*2)
  box(glass,plow?1:0,plow?2:1.42,0,plow?3:3.5,plow?1.38:.82,2*l-.16)
  box(white,plow?1:0,h-.17,0,plow?3.23:3.66,.2,2*l)
  box(blue,.29,h-.55,l-.07,.15,plow?1.15:.74,.11)
  box(plow?0xff3927:lamp,.45,h,0,1.08,.25,.34)
  if(plow){box(red,-1.89,1.64,0,3.67,1.22,2*l);box(blue,w-.3,.62,0,.37,1.29,2*l+.19,.18)}
 }
 for(let s of [-1,1]){
  box(s>0?white:0xff413a,s*w,.8,l*.79,.16,.38,.4)
  box(blue,s*w*.67,.38,l-.03,.87,.71,.24)
 }
 for(const asset of combine(T,o))asset.dispose()
 o.rotation.y=a.speed<0?Math.PI:0
 // Windows on both sides are needed when the vehicle is mirrored.
 if(a.speed<0){o.rotation.y=0;o.scale.x=-1}
 return o
}
export function crossings(T,course){
 const node=new T.Group()
 const rows=course.traffic.map(a=>{
  const proto=vehicle(T,a),n=Math.ceil((55+a.w)/a.period)
  const cars=Array.from({length:2*n+1},()=>proto.clone())
  node.add(...cars)
  return {a,cars,n}
 })
 function update(v){
  for(const {a,cars,n} of rows){
   const under=a.tunnel&&Math.abs(v.x-a.tunnel.x)<a.tunnel.width/2&&v.y<a.base-2.5&&v.d>a.d-4
   const center=-deltaX(a,0,v.tick)
   cars.forEach((car,i)=>{
    const x=center+(i-n)*a.period
    car.visible=v.d<a.d+3&&v.d>a.d-260&&Math.abs(x)<54+a.w&&!(under&&Math.abs(x-v.x)<a.w+5)
    car.position.set(x,a.base,-a.d)
   })
  }
 }
 return {node,update}
}
