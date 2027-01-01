import {workshop,ink,milk,red,cream,light,teal,coal,gold,leaf,cedar,amber} from './yuProps.mjs?v=18'
import {outlines} from './voyageSigns.mjs?v=19'
const C=Math.cos,S=Math.sin,P=Math.PI,hot=0xff542e,blue=0x1deeff,pink=0xff3f94,night=0x161733,peach=0xffb04e
export function pieces(T,lite){
 const kit=workshop(T,lite),cache=new Map(),glyphs=new Map()
 function caption(a,str,color,x,y,z,size){
  Array.from(str).forEach((c,i)=>{
   if(!glyphs.has(c)){
    const p=new T.ShapePath()
    for(const r of outlines[c]){p.moveTo(...r[0]);for(const v of r.slice(1))p.lineTo(...v);p.currentPath.closePath()}
    glyphs.set(c,new T.ShapeGeometry(p.toShapes(true)))
   }
   a.put(glyphs.get(c),color,x+(i-(str.length-1)/2)*size,y,z,size/100,size/100,1)
  })
 }
 function shape(type){
  const b=kit.build(),{box,orb,bar,round,ring,put}=b
  const cone=(c,x,y,z,w,h,a=0)=>put(new T.ConeGeometry(.5,1,lite?6:10),c,x,y,z,w,h,w,a)
  const ends=[-1,1]
  function car(x,z,w,l,h,c,truck){
   box(ink,x,.54,z,w,.69,l);box(c,x,h*.49+.19,z,w,h*.46,l)
   box(0x204763,x,h*.79,z-l*.06,w*.86,h*.37,l*.58);box(c,x,h-.095,z-l*.06,w*.9,.19,l*.61)
   if(truck)box(0xb2cfea,x,h*.63,z-l*.15,w*.95,h*.74,l*.65)
   for(const s of ends){
    box(light,x+w*.35*s,.9,z+l*.5,w*.21,.36,.11)
    box(red,x+w*.35*s,.9,z-l*.5,w*.21,.36,.11)
    for(const j of ends)round(coal,x+s*w*.47,.52,z+l*.3*j,1.04,.39,1.04,P/2)
   }
   box(night,x,.54,z+l*.51,w*.43,.34,.07)
  }
  function fruit(k,x,y,z,r){
   if(k===4){
    for(let j=0;j<8;j++)orb(j%2?0x78bd23:0x9dde2c,x+r*.58*S(2.4*j),y+.31*r*(j-3),z+r*.33*C(2.4*j),r*.98,r*.98,r*.98)
   }else{
    orb(k===2?0xff8806:0xe82836,x,y,z,r*2,r*1.83,r*1.91)
    orb(milk,x-.44*r,y+.43*r,z+.72*r,.27*r,.39*r,.13*r,-.33)
   }
   bar(cedar,x,y+.8*r,z,x+.15*r,y+1.3*r,z,.13*r)
   orb(0x377f2a,x+.5*r,y+1.18*r,z,.89*r,.36*r,.56*r,.34)
  }
  function cart(x,z,w){
   box(teal,x,.62,z,w,.19,2.41);box(red,x,2.7,z,w+.21,.22,.27)
   for(const s of ends){
    for(const u of ends)round(coal,x+w*.37*s,.28,z+u*.82,.54,.32,.54,0,P/2)
    bar(teal,x+w*.47*s,.58,z,x+w*.5*s,2.7,z,.18)
   }
   fruit(1,x-.66,1.46,z,.72);fruit(2,x+.6,1.4,z,.69)
   for(let i=-2;i<=2;i++)box(teal,x+i*w*.22,1.16,z+1.14,.105,1.13,.16)
   box(teal,x,1.68,z+1.14,w,.18,.22)
  }
  if(type==='lavadragon'){
   for(let i=0;i<14;i++){
    const x=4.62-i*.81,y=1.62+.48*S(i*.73),w=1.04-.038*i
    orb(i%2?0x852446:0xac303a,x,y,0,2*w+1,1.86*w,2.51*w)
    orb(i%2?peach:hot,x,y-.33,.47*w,1.1*w,1.23*w,1.83*w)
    cone(gold,x,y+w,0,w,w*1.53,.38)
   }
   orb(hot,5.14,2.1,0,2.94,2.31,2.9)
   orb(0xff9a39,6,1.68,0,2.31,1.26,2.53)
   for(const s of ends){
    orb(light,5.22,2.54,s*1.26,.69,.79,.36);orb(night,5.34,2.52,s*1.41,.29,.48,.15)
    cone(cream,4.39,3.04,.78*s,.78,1.3,.49)
    orb(ink,6.57,2.17,.69*s,.32,.28,.22)
    bar(gold,6.5,1.73,.89*s,6.93,2.4,1.39*s,.11)
   }
  }else if(type==='fireball'||type==='comet'){
   const fire=type==='fireball'
   const mat=fire?hot:blue
   orb(mat,.54,1.89,0,3.9,3.59,2.63)
   for(let j=0;j<6;j++)cone(j%2?light:mat,-.87,1.8+S(j)*1.03,.66*C(j),1.15,3.9,1.52)
   orb(cream,.6,1.88,1.05,2.19,2.15,.6)
   for(const s of ends)orb(ink,.84+s*.47,2.12,1.31,.23,.54,.16)
  }else if(type==='magmacar'){
   box(ink,0,1.38,0,7.87,1.9,2.65)
   for(const s of ends)round(coal,s*2.4,.6,1,.96,1,.96,0,P/2)
   for(let j=-3;j<=3;j++)cone(j%2?gold:red,j,2.63,0,1.65,1.86,.31)
   box(peach,0,2.09,0,7.96,.25,2.8)
  }else if(type==='laserdrone'||type==='ufodisc'){
   const u=type==='ufodisc'
   orb(u?blue:pink,0,2.37,0,u?4.7:3,2.63,2.56)
   orb(night,0,2.03,1.1,2.5,1.32,.45);for(const s of ends)orb(light,s*.52,2.08,1.32,.35,.55,.18)
   if(u){
    round(0x6760b5,0,1.5,0,7.5,.69,2.74)
    for(let j=-3;j<=3;j++)orb(gold,j,1.5,1.25,.41,.44,.46)
   }else for(const s of ends){bar(ink,s,2.11,0,s*2.07,3,0,.23);ring(blue,2.11*s,3.07,0,.63,.15)}
  }else if(type==='cyberbike'){
   for(const s of ends){round(night,1.83*s,1.14,0,2.26,1.38,2.26,0,P/2);ring(blue,1.83*s,1.14,.7,.88,.14,0)}
   bar(pink,-2,1.4,0,1.88,2.28,0,.68,1.6);orb(ink,0,2.66,0,2.5,1.52,1.53);box(blue,.59,2.83,.71,1,.31,.11)
  }else if(type==='startrain'||type==='holotrain'){
   const classic=type==='startrain',c=classic?0x154956:night
   for(const j of [-5,0,5]){
    box(c,j,1.56,0,4.85,2.73,2.84)
    for(const s of ends){box(classic?light:blue,j+1.08*s,2.15,1.43,1.58,1,.08);round(coal,j+1.39*s,.46,1.2,.9,.28,.9,0,P/2)}
    box(classic?gold:pink,j,1.16,1.47,4.82,.21,.09);box(classic?ink:blue,j,2.99,0,4.86,.35,2.91)
   }
  }else if(type==='roof'){
   box(ink,0,-2.5,0,13.1,4.74,22);box(gold,0,-.23,0,13.4,.45,22)
   for(let j=-4;j<=4;j++)for(const s of ends){box(light,6.57*s,-1.81,j*2.28,.15,1.85,1.61);box(cedar,s*5.61,.04,j*2.3,.31,.1,2.34)}
   for(const s of ends){bar(ink,0,.09,-3,s*3.88,.09,1,.74,.19);orb(milk,4.55*s,-1.74,11,1.68,1.68,.55)}
  }else if(['sedan','truck','sportscar','highwaybus','cab','plow'].includes(type)){
   const [w,l,h,c,t]=({sedan:[4.1,6.6,2.3,red],sportscar:[4,6.2,1.9,amber],truck:[4.7,10.8,3.6,indigo(),true],highwaybus:[4.8,12.4,3.8,teal,true],cab:[5.2,2.26,1.82,gold],plow:[8,3.24,3,red,true]})[type]
   car(0,0,w,l,h,c,t)
   if(type==='cab')box(light,0,2,0,1,.4,.8)
   if(type==='plow')box(amber,0,.62,1.52,7.96,.93,.52)
  }else if(type==='basketball'){
   orb(0xff722a,0,1.76,0,3.61,3.51,2.59)
   for(const s of ends)ring(coal,0,1.76,0,1.69,.055,0).rotation.y=s*.53
   box(ink,0,1.76,1.27,3.16,.08,.08)
  }else if(type==='chalkboard'){
   box(cedar,0,2.09,0,8.4,3.27,1);box(0x156050,0,2.09,.54,8,2.93,.09)
   caption(b,'放課後',milk,0,2,.64,1.84)
   for(const s of ends)box(coal,3*s,.47,0,.54,.96,2.56)
  }else if(type==='vaultbox'){
   for(let j=0;j<4;j++){box(j===3?cream:cedar,0,.41+j*.84,0,6.37-j*.41,.79,2.85);box(j===3?cream:night,0,.4+j*.84,1.44,1.52,.28,.1)}
  }else if(type==='basketcar'||type==='carttrain'||type==='shopcart'){
   for(const x of type==='carttrain'?[-4.73,0,4.73]:[0])cart(x,0,type==='shopcart'?3.6:4.65)
   if(type==='shopcart'){box(teal,0,.85,-1.3,3.4,.4,2.6);box(gold,0,1.28,1.26,3.45,.3,.2)}
  }else if(type.startsWith('fruit'))fruit(+type.at(-1),0,2.1,0,1.63)
  else if(type==='butterstick'){box(gold,0,1.18,0,5.12,2.33,2.78);box(milk,-1,1.2,0,2.43,2.41,2.81);box(teal,-1,1.2,1.42,2.34,.65,.04)}
  else if(type==='giantplate'){round(milk,0,.41,0,6.29,.74,2.94);orb(cream,0,1,0,4.13,.86,2.6);orb(gold,0,1.36,0,2.44,1.51,2.18)}
  else if(type==='toastcart'){
   for(const j of [-4.61,0,4.61]){box(red,j,1,0,4.44,1.96,2.85);box(cedar,j,2.21,0,3.2,2.15,1);box(cream,j,2.19,.54,2.84,1.85,.14);round(ink,j,.85,1.41,.77,.25,.77,0,P/2)}
  }else if(type==='pan'){
   round(ink,0,0,0,13,.31,12);ring(0xff4e2e,0,.21,0,6.32,.33)
   for(let j=0;j<6;j++)orb(milk,1.84*S(j),.25,1.83*C(j),5,.26,4.44)
   orb(gold,0,.46,0,3.37,.73,3.31)
   for(const s of ends)bar(light,0,.21,-5.72,s*3.4,.21,-3.52,.62,.23)
   box(cedar,0,.04,8.79,2.18,.24,6.2)
  }else throw Error(type)
  const m=b.bake();m.name=type;return m
 }
 function indigo(){return 0x4464b1}
 function model(type){if(!cache.has(type))cache.set(type,shape(type));return cache.get(type).clone()}
 return {...kit,model,caption}
}
