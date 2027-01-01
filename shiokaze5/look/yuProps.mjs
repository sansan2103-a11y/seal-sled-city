// Models made for the course. Metres. +Z faces the camera. Geometry is batched per prop.
import {combine} from './batch.mjs'
import {outlines} from './yuSigns.mjs?v=18'
export const ink=0x132d53,cream=0xfff3d5,milk=0xfffdf1,red=0xdd3931,gold=0xffbb40,amber=0xff8823,
 wine=0x842335,teal=0x117588,sea=0x109e94,cedar=0x914731,coal=0x331d2a,leaf=0x60a441,light=0xffdf91
export function workshop(T,lite=false){
 const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,lite?12:24),sphere=new T.SphereGeometry(.5,lite?8:12,lite?5:8)
 const grain=new T.SphereGeometry(.5,5,3),mats=new Map(),geos=new Set([cube,tube,sphere,grain]),chars=new Map()
 const dispose=()=>{for(const item of [...mats.values(),...geos])item.dispose();mats.clear();geos.clear();chars.clear()}
 function character(c){
  if(!chars.has(c)){
   const path=new T.ShapePath()
   for(const r of outlines[c]){path.moveTo(...r[0]);for(const p of r.slice(1))path.lineTo(...p);path.currentPath.closePath()}
   chars.set(c,new T.ShapeGeometry(path.toShapes(true)))
  }
  return chars.get(c)
 }
 function build(){
  const root=new T.Group()
  function put(g,color,x,y,z,w=1,h=1,l=1,rz=0,rx=0,ry=0){
   if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:color===light?.98:color===gold?.21:0}))
   const o=new T.Mesh(g,mats.get(color));o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(w,h,l);root.add(o);return o
  }
  const box=(...args)=>put(cube,...args),orb=(...args)=>put(sphere,...args),round=(...args)=>put(tube,...args)
  function ring(color,x,y,z,r,s,axis=1){return put(new T.TorusGeometry(r,s,lite?4:7,lite?20:40),color,x,y,z,1,1,1,0,axis*Math.PI/2)}
  function bar(color,x,y,z,a,b,c,w,h=w){
   const v=new T.Vector3(a-x,b-y,c-z)
   box(color,(x+a)/2,(y+b)/2,(z+c)/2,w,v.length(),h).quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
  }
  function text(str,color,x,y,z,size){
   Array.from(str).forEach((c,i)=>put(character(c),color,x+(i-(str.length-1)/2)*size,y,z,size/100,size/100,1))
  }
  function bake(){
   for(const a of combine(T,root))geos.add(a)
   const mesh=root.children[0];mesh.material.roughness=.45;mesh.geometry.computeBoundingSphere()
   return mesh
  }
  return {put,box,orb,round,bar,ring,text,bake}
 }
 function sculpt(type){
  const {orb,round,ring,box,put,bar,bake,text}=build()
  const butter=0xffd52a,beak=0xff7a19,pink=0xff947e,sky=0x62daca
  if(type==='rubberduck'||type==='duckling'){
   // Facing +X. A folded tenugui on a full-sized duck.
   orb(butter,-.21,1.05,0,4.06,2.06,2.94)
   orb(butter,1.04,2.17,0,2.47,2.27,2.47)
   orb(butter,-1.96,1.42,0,1.6,.92,1.56,-.62)
   orb(beak,2.23,1.93,0,1.2,.43,1.29)
   orb(0xb94a1c,2.23,1.84,0,1.11,.22,1.18)
   orb(beak,2.22,1.78,0,1,.23,1.09)
   for(const s of [-1,1]){
    orb(ink,1.63,2.32,s*1.055,.33,.415,.24)
    orb(milk,1.71,2.43,s*1.15,.102,.128,.095)
    orb(pink,1.38,2.01,s*1.172,.43,.195,.092)
    orb(0xffb817,-.63,1.16,1.28*s,2.02,1.02,.51,-.23)
    orb(0xffdf5c,-.66,1.27,1.32*s,1.94,.91,.49,-.23)
   }
   if(type==='rubberduck'){
    orb(milk,1,3.26,0,1.58,.32,1.39)
    box(milk,1,3.32,0,1.29,.22,1.06)
    for(const dx of [-.46,.43])box(teal,1+dx,3.34,0,.11,.25,1.08)
    box(cream,1.16,3.13,1.04,.91,.13,.64,0,.69)
   }else{
    orb(leaf,.77,3.27,0,.84,.39,.44,-.5)
    orb(leaf,1.23,3.32,0,.73,.37,.37,.64)
   }
  }else if(type==='goldTub'){
   const n=lite?20:32
   for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n
    box([0xf4b244,0xffce62,0xf1a53d][i%3],6.41*Math.sin(a),-1.71,6.41*Math.cos(a),40.65/n,3.67,.46,0,0,a)
   }
   for(const y of [-2.7,-.62,.12])ring(y===.12?light:0xac5a1a,0,y,0,6.55,.18)
   round(gold,0,-.11,0,12.8,.22,12.8)
   for(let i=-6;i<=6;i++)box(i%2?0xffce62:0xf6b446,0,.017,i*.94,2*Math.sqrt(38-i*i*.884),.05,.89)
   ring(cream,0,.09,0,5.8,.1)
   for(const s of [-1,1])for(const z of [-1.3,1.3])bar(ink,0,.12,z-1.24,2.14*s,.12,z+1,.62,.1)
   for(const s of [-1,1])orb(light,s*6.58,.31,0,.67,.69,.67)
  }else if(type==='soapbar'){
   for(const s of [-1,1])orb(0xee83a9,1.45*s,.77,0,2.45,1.47,2.68)
   box(0xfa99bb,0,.76,0,3.21,1.38,2.5)
   for(let i=0;i<9;i++)orb(i%2?milk:0xbcecf6,1.7*Math.sin(i*4),1.45+Math.sin(i*4.7)*.41,.72*Math.cos(i),.82,.8,.79)
   text('湯',milk,0,.81,1.27,1.01)
  }else if(type==='towelcart'){
   box(ink,0,.62,0,13.6,.4,2.94)
   for(const s of [-1,1])for(const j of [-1,1])round(coal,5.49*s,.39,j*1.18,.82,.29,.82,0,Math.PI/2)
   for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
    box([cream,sky,0xf4a481][(i+3+j)%3],2.6*i,1.15+.73*j,0,2.48,.7,2.81)
    box(milk,2.6*i-.63,1.15+.73*j,0,.2,.71,2.83)
   }
  }else if(type==='milk'){
   put(new T.LatheGeometry([[.01,0],[.84,0],[.96,.21],[.96,2.1],[.64,2.48],[.64,2.74],[.01,2.74]].map(v=>new T.Vector2(...v)),lite?12:24),cream,0,0,0)
   round(red,0,2.76,0,1.54,.28,1.54)
   round(teal,0,1.19,0,1.96,1.36,1.96);text('牛乳',milk,0,1.23,1,.68)
  }else if(type==='lantern'){
   orb(red,0,0,0,2.5,3.4,2.5)
   for(let j=-3;j<=3;j++)ring(0xff9c56,0,.39*j,0,1.25*Math.sqrt(1-(.39*j/1.7)**2),.04)
   for(const s of [-1,1])round(ink,0,s*1.63,0,1.58,.38,1.58)
   text('湯',light,0,0,1.33,1.4)
  }else throw Error(type)
  const m=bake();m.name=type;return m
 }
 return {sculpt,build,dispose}
}
