// Models made for the course. Metres. +Z faces the camera. Geometry is batched per prop.
import {combine} from './batch.mjs'
import {outlines} from './sushiSigns.mjs?v=18'
export const ink=0x202438,cream=0xfff3d5,milk=0xfffdf1,red=0xdd3931,gold=0xffbb40,amber=0xff8823,
 wine=0x842335,teal=0x096069,sea=0x109e94,cedar=0x914731,coal=0x331d2a,leaf=0x60a441,light=0xffdf91
export function shop(T,lite=false){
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
 function dish(kind){
  const b=build(),{orb,box,round,ring,put}=b
  const rim=({tuna:0x1a63ab,salmon:0x9a2335,tamago:0x0d736c,shrimp:0x381e2b,ikura:0x1e3248})[kind]
  const lathe=(color,pts)=>put(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),lite?24:48),color,0,0,0)
  lathe(rim,[[.01,.04],[1.56,.04],[1.66,.22],[2.63,.33],[3.11,.58],[3.14,.69],[2.83,.68],[2.26,.49],[.01,.49]])
  round(milk,0,.49,0,4.67,.04,4.67)
  ring(gold,0,.69,0,3.067,.052);ring(gold,0,.55,0,2.43,.045)
  if(!lite)for(let i=0;i<16;i++){
   const t=i*Math.PI/8
   for(const e of [-1,1])put(grain,cream,2.79*Math.sin(t+.033*e),.643,2.79*Math.cos(t+.033*e),.18,.052,.38,0,-.43,t+e*.57)
  }
  orb(0xc4b099,0,.526,0,4.22,.07,2.5)
  // Squared, softly curved cross sections, draped over the rice.
  function pillow(col,rx,rz,y,h,curve=0,stripe=null){
   const pos=[],idx=[],W=lite?12:24,H=lite?10:20
   const sp=(a,k)=>Math.sign(a)*Math.abs(a)**k
   for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){
    const t=j*Math.PI*2/H,u=(i/W-.5)*Math.PI
    const x=sp(Math.sin(u),.84),f=sp(Math.cos(u),.37)
    const z=sp(Math.sin(t),.68)*f
    pos.push(rx*x,y+h*sp(Math.cos(t),.64)*f-curve*x**4+.034*z,rz*z)
    const k=j*(W+1)+i
    if(i<W&&j<H)idx.push(k,k+1+W,k+1,k+1,k+1+W,k+W+2)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
   put(g,col,0,0,0)
   if(stripe)for(let i=-3;i<=3;i++){
    const p=[],tri=[]
    for(let j=0;j<=14;j++){
     const t=-1.5+j*.31
     for(const side of [-1,1]){
      const x=i*.218+.093*Math.sin(t)-.057*Math.cos(2*t)+side*(kind==='tuna'?.009:.032)
      const f=(1-Math.abs(x)**(2/.84))**.185
      const z=sp(Math.sin(t),.68)*f
      p.push(rx*x,y+(h+.024)*sp(Math.cos(t),.64)*f-curve*x**4+.034*z,(rz+.036)*z)
     }
     const k=j*2
     if(j<14)tri.push(k,k+2,k+1,k+1,k+2,k+3)
    }
    const v=new T.BufferGeometry();v.setAttribute('position',new T.Float32BufferAttribute(p,3));v.setIndex(tri);v.computeVertexNormals();put(v,stripe,0,0,0)
   }
  }
  if(kind!=='ikura')pillow(0xffefd1,1.95,1.08,1.24,.71)
  if(!lite&&kind!=='ikura')for(let n=0;n<93;n++){
   const a=n*2.4,y=(n%4-1.5)*.295
   put(grain,n%3?milk:cream,1.89*spow(Math.cos(a))*(1-y*y*.5),1.24+y,1.036*spow(Math.sin(a))*(1-y*y*.52),.38,.245,.26,n*.8)
  }
  function spow(v){return Math.sign(v)*Math.abs(v)**.74}
  if(kind==='salmon'||kind==='tuna'){
   pillow(kind==='salmon'?0xff7136:0xc61d3c,2.54,1.24,2.25,.42,.58,kind==='salmon'?0xffd7a2:0xec5971)
   orb(kind==='salmon'?0xffac6c:0xfa6983,-.77,2.68,-.32,1.52,.038,.18)
   if(kind==='tuna')for(let n=0;n<5;n++)orb(n%2?leaf:0x98bb43,.82+(n-2)*.14,2.72+n%2*.06,-.2,.64,.15,.26,n*.8)
  }else if(kind==='tamago'){
   pillow(0xffb61d,2.41,1.22,2.26,.59,.08)
   box(0x1c3534,0,1.73,0,1,2.37,2.46)
   for(let i=0;i<5;i++)box(0x294838,-.41+i*.2,1.73,1.24,.04,2.3,.01)
  }else if(kind==='shrimp'){
   for(let i=0;i<6;i++){
    orb(i%2?0xff8142:0xff9960,-1.67+i*.66,2.17+.33*Math.sin(i*.62),0,1.34,1.01-i*.049,2.37-.21*i,-.06*i)
    orb(cream,-1.77+i*.66,2.17+.33*Math.sin(i*.62),0,.88,1.039-i*.049,2.41-.21*i,-.06*i)
   }
   for(const s of [-1,1])orb(0xef4932,2,2.63,s*.35,1.75,.5,.8,.61,0,-s*.39)
  }else{
   for(let i=-1;i<=1;i+=2){
    round(0x1d3330,i*.89,1.42,0,2.27,1.84,2.3)
    for(let j=0;j<(lite?9:26);j++){
     const t=j*2.4,r=Math.sqrt(j/(lite?9:26))
     orb(j%2?0xf04d11:0xff7a16,i*.89+r*Math.cos(t),2.63-.25*r,r*Math.sin(t),.6,.58,.59)
     if(!lite)put(grain,cream,i*.89+r*Math.cos(t)-.09,2.83-.25*r,r*Math.sin(t)+.18,.11,.11,.11)
    }
   }
  }
  if(kind!=='ikura')for(let i=0;i<4;i++)orb(i%2?0x93c941:0x75ad40,-1.51+i*.16,.81+i*.054,1.37,.62,.55,.57)
  const m=b.bake();m.name=kind;return m
 }
 return {build,dish,dispose}
}
