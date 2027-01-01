// Snowbound, original props. Geometry is baked to a single mesh. Faces +Z except side traffic (+X).
import {workshop,ink,milk,red,cream,light,teal,coal,gold,leaf,cedar,amber} from './yuProps.mjs?v=18'
const C=Math.cos,S=Math.sin,P=Math.PI,blue=0x29eaff,rose=0xff587e,navy=0x182046,violet=0x875aff,steel=0x6b83a1
export const collection=['boat','lamp','snow','wind','pumpkin','key','bell','moon','sun','scroll','pearl','wing','star','drone','starbird','whale','shark','griffin','airship','railbeam','diver','jelly','cloud','balloon','fox','owl']
export function sculpture(T,lite){
 const k=workshop(T,lite),pool=new Map()
 function make(type){
 const a=k.build(),{box,orb,ring,put,bar,round}=a
 const cone=(c,x,y,z,w,h,angle=0)=>put(new T.ConeGeometry(w/2,h,lite?6:10),c,x,y,z,1,1,1,angle)
 function sparkle(x,y,z,r,c=gold){
  const q=new T.Shape()
  for(let i=0;i<10;i++){let t=i*P*.2,l=i%2?.46*r:r;q[i?'lineTo':'moveTo'](S(t)*l,C(t)*l)}
  q.closePath();put(new T.ExtrudeGeometry(q,{depth:.18*r,bevelEnabled:false}),c,x,y,z)
 }
 function sail(x,h,z,c,sign){
  let q=new T.Shape();q.moveTo(0,0);q.lineTo(.25*sign,h);q.quadraticCurveTo(4.4*sign,h*.44,5.2*sign,.38);q.lineTo(0,0)
  put(new T.ExtrudeGeometry(q,{depth:.14,bevelEnabled:false}),c,x,1.4,z)
 }
 if(type==='boat'){
  orb(ink,0,.55,0,13,3.5,3.6);orb(red,0,.15,0,12.7,2.9,3.76);box(cream,0,1.5,0,11,.35,3)
  for(let i=-3;i<=3;i++)orb(light,i*1.31,.51,1.77,.53,.53,.26)
  bar(cedar,0,1,0,0,13,0,.28);sail(-.3,10,.3,milk,-1);sail(.4,7.85,0,teal,1);box(red,1.3,12.6,0,2.6,1.12,.18);sparkle(-1.64,4.1,.5,1.03,gold)
 }else if(type==='lamp'||type==='pumpkin'){
  ring(gold,0,1.69,0,.56,.1,0)
  if(type==='lamp'){
   round(cedar,0,0,0,1.94,2.54,1.94);round(light,0,0,0,2,2,2)
   for(let i=0;i<8;i++)round(red,C(i*P/4),0,S(i*P/4),.115,2.3,.115)
   cone(red,0,1.36,0,2.9,1.05);round(gold,0,-1.17,0,2.48,.21,2.48);sparkle(0,0,1.08,.59)
  }else{
   for(let i=0;i<7;i++)orb(i%2?amber:0xff7723,C(i*.898)*.84,0,S(i*.898)*.84,1.39,2.61,1.36)
   for(let s of [-1,1])cone(coal,s*.6,.2,1.38,.66,.7,s*.29)
   box(coal,0,-.54,1.38,1.36,.25,.15);box(light,.21,-.42,1.47,.24,.26,.13)
   round(navy,0,1.28,0,3.48,.22,3.48);cone(violet,.12,2.07,0,2.1,2.09,-.29);round(gold,0,1.57,0,1.97,.24,1.97)
  }
 }else if(type==='snow'){
  ring(blue,0,0,0,4.85,.17,0);ring(milk,0,0,0,4.53,.072,0)
  for(let i=0;i<12;i++){let t=P*i/6;const x=4.8*C(t),y=4.8*S(t);box(milk,x,y,0,.91,.91,.38,t+.75);orb(blue,x,y,.24,.44,.44,.32)}
 }else if(type==='wind'){
  for(let i=0;i<6;i++)round(i%2?milk:red,i*1.23,.23*S(i),0,2.4-i*.28,1.28,2.4-i*.28,1.57)
  ring(gold,-.6,0,0,1.2,.14,0).rotation.y=P/2
  for(let s of [-1,1])bar(cream,-2,0,0,-.61,s,0,.15)
 }else if(type==='key'){
  for(let s of [-1,1])ring(light,.66*s,.96,0,.72,.22,0)
  round(gold,0,-.51,0,.52,3,.52);box(amber,.48,-1.55,0,1,.82,.48);box(gold,.92,-1.55,0,.38,1.18,.64);ring(gold,0,0,0,2.46,.087,0)
 }else if(type==='bell'){
  put(new T.CylinderGeometry(3.7,6.35,4,20),0xbf6826,0,2.36,0)
  orb(gold,0,4.3,0,7.5,2.57,7.5);round(amber,0,.61,0,13.4,.91,13.4);round(light,0,.37,0,13.7,.29,13.7);ring(ink,0,6.14,0,1.32,.36,0)
  for(let i=0;i<12;i++)orb(ink,C(i*.524)*5.2,2,S(i*.524)*5.2,.81,.8,.81)
  sparkle(0,2.68,5.34,1.32)
 }else if(type==='sun'||type==='moon'){
  if(type==='sun'){orb(gold,0,0,0,3.15,3.15,.94);for(let j=0;j<12;j++)cone(amber,2.11*C(j*P/6),2.11*S(j*P/6),0,.62,.91,j*P/6-P/2)}
  else{const q=new T.Shape();q.moveTo(.72,2.2);q.bezierCurveTo(-3.96,1.86,-2.37,-4.36,2.19,-1);q.bezierCurveTo(-.83,-1.2,-1.12,1,.72,2.2);put(new T.ExtrudeGeometry(q,{depth:.61,bevelEnabled:false}),blue,0,0,0);sparkle(1,.75,0,.71,light)}
 }else if(type==='scroll'){
  box(cream,0,0,0,2.75,3.1,.22)
  for(let s of [-1,1]){round(red,0,1.57*s,0,.68,3.3,.68,P/2);round(gold,0,1.57*s,0,.39,4,.39,P/2)}
  for(let j=0;j<4;j++)box(ink,0,0,.21,.46,2.15,.16,j*.78)
  orb(red,0,0,.41,.65,.65,.18)
 }else if(type==='pearl'){
  orb(milk,0,.14,0,2.54,2.54,2.54);orb(light,-.41,.61,1.08,.68,.62,.4)
  for(let i=-3;i<=3;i++)orb(i%2?rose:0xfd8aaf,i*.48,-1.1,.72,1.05,2.31,.65,-i*.28)
  ring(blue,0,.09,0,2.48,.12,0)
 }else if(type==='wing'){
  for(const s of [-1,1])for(let j=0;j<4;j++)orb(j===0?gold:milk,s*(3.1-j*.38),1.83-j*.77,0,6-j*.72,.9,.85,s*.48)
  sparkle(0,0,.82,1.75)
 }else if(type==='star'){
  ring(blue,0,0,0,2.66,.13,0);sparkle(0,0,0,2.21);sparkle(0,0,.43,1.19,light)
 }else if(type==='drone'){
  orb(steel,0,1.93,0,3.51,1.65,2.3);orb(navy,0,1.67,.76,2.46,1.14,1.15)
  ring(gold,0,1.69,1.3,.54,.108,0);orb(blue,0,1.69,1.28,.76,.76,.4)
  for(let s of [-1,1]){bar(navy,s,1.82,0,2.2*s,2.52,0,.43);ring(blue,2.02*s,2.55,0,.91,.115);box(gold,2.02*s,2.56,0,1.71,.12,.2,0,0,s*.4);bar(steel,s,.57,0,s*.77,1.57,0,.17);box(ink,s,.53,0,.23,.17,1.7)}
 }else if(type==='starbird'||type==='griffin'){
  let c=type==='griffin'?amber:0x7f50dd
  orb(c,0,1.71,0,2.8,2.47,2.07);orb(cream,.2,1.49,.52,1.85,1.95,1.21);orb(milk,.47,2.54,0,2.22,2.18,2.26)
  cone(gold,1.74,2.4,0,.99,1.44,-P/2)
  for(let s of [-1,1]){
   orb(ink,.96,2.81,.94*s,.52,.61,.31);orb(milk,1.04,2.95,1.09*s,.15,.15,.08)
   for(let j=0;j<3;j++)orb(j===0?gold:c,-1.32,2.6-j*.47,s*.81,3.16-j*.36,.64,.57,-.56)
  }
  sparkle(.12,3.62,0,.55)
 }else if(type==='whale'||type==='shark'){
  const big=type==='whale',col=big?0x3774bc:0x365c7e
  orb(col,.95,1.73,0,11.74,3.32,3.02);orb(0xaafffa,1.38,1.06,0,10.01,1.83,2.88)
  orb(col,-4.6,1.68,0,4.54,1.57,1.74)
  for(let s of [-1,1]){
   orb(col,-6.04,1.76+s*.62,0,3.04,1.28,.49,-s*.66)
   orb(ink,4.65,2,s*1.16,.62,.7,.38);orb(milk,4.81,2.12,s*1.36,.22,.23,.09)
   orb(col,1.15,1.16,s*1.36,3.41,1.01,.51,.48)
   if(big)for(let j=0;j<4;j++){let x=j*1.43-2.43;round(ink,x,2.14,s*1.42,1.09,.14,1.09,0,P/2);round(light,x,2.14,s*1.53,.78,.18,.78,0,P/2)}
  }
  if(!big){cone(steel,0,3.12,0,2.48,2.46,.41);for(let i=0;i<4;i++)bar(gold,2+i*.48,1.63,1.56,1.74+i*.48,2.46,1.45,.17)}
 }else if(type==='railbeam'||type==='airship'){
  const jet=type==='airship'
  if(jet){orb(cream,0,2.04,0,14.69,2.6,2.87);orb(amber,0,1.97,0,14.92,1.49,3);for(let s of [-1,1])box(red,-6.05,2+s*.71,0,2.31,1.44,.43,-s*.38)}
  else{box(ink,0,1.66,0,13.62,2.85,2.51);box(rose,0,.64,0,13.72,.62,2.77);box(milk,0,2.91,0,13.76,.57,2.82)}
  for(let s of [-1,1])for(let j=-4;j<=4;j++){let x=j*1.37;box(navy,x,1.84,s*1.41,1.21,1.31,.23);box(j%3?blue:light,x,1.84,s*1.55,.93,.98,.08)}
  for(let s of [-1,1])round(gold,s*5,.25,0,.6,1.74,.6,0,1.57)
 }else if(type==='diver'){
  orb(gold,0,1.79,0,4.99,2.73,2.64);round(amber,0,3.23,0,1.66,.72,1.66);round(steel,0,3.8,0,.28,1,.28)
  for(let s of [-1,1])for(let j=-1;j<=1;j++){ring(ink,j*1.32,1.86,s*1.19,.45,.1,0);orb(blue,j*1.32,1.86,s*1.21,.81,.81,.33)}
  ring(red,-2.37,1.78,0,.73,.16,0)
 }else if(type==='jelly'||type==='cloud'){
  const jelly=type==='jelly'
  if(jelly){orb(rose,0,2.8,0,5.24,2.52,2.53);orb(cream,0,2.33,0,4.92,1.66,2.63)
  for(let i=-3;i<=3;i++){let x=i*.55;bar(i%2?violet:rose,x,2,0,x+.25,1,0,.22);bar(rose,x+.25,1,0,x,.23,0,.18)}}
  else{for(let i=-1;i<=1;i++)orb(i?steel:0x9095bf,i*1.75,2.3+(i?0:.4),0,3,2.3,2.46)
   bar(light,.3,2,1,-.42,1,1,.43);bar(gold,-.51,1,1,.44,1,1,.4);bar(gold,.44,1,1,-.46,.1,1,.29)}
  for(let s of [-1,1])orb(ink,s*.77,2.63,1.25,.35,.57,.23)
 }else if(type==='balloon'){
  for(let i=-1;i<=1;i++){orb([blue,rose,gold][i+1],2.24*i,2.68,0,2.73,3.03,2.66);bar(cream,2.24*i,2,0,i,.61,0,.11)}
  box(cedar,0,.44,0,3.61,.84,1.81)
 }else if(type==='owl'||type==='fox'){
  const owl=type==='owl'
  orb(owl?milk:amber,0,1.84,0,4.8,3.84,3.43)
  for(const s of [-1,1]){
   cone(owl?steel:amber,1.54*s,3.52,0,1.4,1.92,-s*.31)
   orb(cream,1.13*s,1.57,1.06,2.78,2.5,1.3)
   orb(ink,.91*s,2.03,1.75,owl?1.13:.66,owl?1.33:.66,.31);orb(milk,.91*s-.1,2.2,1.92,.23,.23,.1)
   orb(rose,1.5*s,1.36,1.68,.64,.31,.18)
  }
  cone(owl?gold:coal,0,1.48,1.84,.75,.82,P)
 }else throw Error(type)
 const mesh=a.bake();mesh.name=type;return mesh
 }
 function model(type){
  if(!pool.has(type))pool.set(type,make(type))
  return pool.get(type).clone()
 }
 return {...k,model}
}
