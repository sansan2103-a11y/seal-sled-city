import {earnedTreat} from './treat.mjs?v=26'
// All state belongs to a single adventure book. No wall clock or daily penalties.
const buddy=()=>({xp:0,heart:0,pet:true,meal:true})
export const fresh=()=>({pup:buddy(),smile:buddy(),snacks:0,runs:0,slingshot:0,sled:0,rocket:0,enabled:true})
const exact=(v,t)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===Object.keys(t).length&&Object.keys(t).every(k=>Object.hasOwn(v,k))
const nat=n=>Number.isSafeInteger(n)&&n>=0
const good=p=>exact(p,buddy())&&nat(p.xp)&&nat(p.heart)&&typeof p.pet==='boolean'&&typeof p.meal==='boolean'
export const validCare=v=>exact(v,fresh())&&good(v.pup)&&good(v.smile)&&typeof v.enabled==='boolean'&&
 ['snacks','runs','slingshot','sled','rocket'].every(k=>nat(v[k]))&&v.snacks<=99
export const names={pup:'ふわふわ',smile:'にっこり'}
export const food={feed:{name:'えさ',heart:3},fish:{name:'おさかな',heart:5},snack:{name:'おやつ',heart:7}}
export const need=l=>4*(l-1)**2+24*(l-1)
export const level=p=>{let l=1;while(l<100&&p.xp>=need(l+1))l++;return l}
export const hearts=p=>Math.min(5,[10,45,120,260,500].filter(v=>p.heart>=v).length)
export const favorite=id=>id==='pup'?'fish':'snack'
export const gear={
 slingshot:{name:'パチンコ',desc:'強い発射で300m',stat:'初速',rate:.2},
 sled:{name:'ソリ',desc:'滑走距離',stat:'抵抗',rate:-.35},
 rocket:{name:'ロケット',desc:'点火して300m',stat:'推進',rate:.6}
}
const targets=[0,3,8,16,28,45,68,96,132,180,250]
export function craft(b,key){
 const m=gear[key],unit=key==='sled'?700:1
 let rank=0
 while(rank<10&&b.care[key]>=targets[rank+1]*unit&&b.upgrades[key]>=Math.min(50,6+rank*5))rank++
 return {...m,rank,now:b.care[key],goal:targets[rank+1]*unit||0,lv:Math.min(50,6+rank*5),unit:unit>1?'m':'回'}
}
export function interact(b,op){
 const c=structuredClone(b.care),id=op.id
 if(!Object.hasOwn(names,id))throw Error('相棒を選び直してください')
 const p=c[id],k=op.action
 let coins=b.coins
 if(k==='toggle')c.enabled=!c.enabled
 else if(k==='pet'){
  if(!p.pet)throw Error('もうなかよし度が上がりました')
  p.pet=false;p.heart+=2;p.xp+=4
 }else{
  if(!Object.hasOwn(food,k)||!p.meal)throw Error('150m滑るとまた食べられるよ')
  if(k==='fish'){
   if(coins<10)throw Error('おさかなが足りません')
   coins-=10
  }
  if(k==='snack'){
   if(!c.snacks)throw Error('おやつがありません')
   c.snacks--
  }
  const amount=food[k].heart+(favorite(id)===k?2:0)
  p.meal=false;p.heart+=amount;p.xp+=amount*2
 }
 return {care:c,coins}
}
export function afterRun(b,r){
 const c=structuredClone(b.care)
 if(r.d<150||!Object.hasOwn(names,r.buddy))return c
 const p=c[r.buddy]
 c.runs++
 p.pet=true;p.meal=true
 p.xp+=Math.floor(r.d/25)+Math.min(12,r.bells*2)+(r.status==='goal'?20:0)
 c.sled+=Math.floor(r.d)
 if(r.d>=300&&r.power>=.90)c.slingshot++
 if(r.d>=300&&r.fuel===false)c.rocket++
 if(earnedTreat(r))c.snacks=Math.min(99,c.snacks+1)
 return c
}
export function boost(b,id){
 const p=b.care[id],lv=level(p),bond=hearts(p)
 return {launch:craft(b,'slingshot').rank*.002,drag:craft(b,'sled').rank*.0035+(lv-1)/99*.035,
  push:craft(b,'rocket').rank*.006+bond*.004}
}
export function tune(b,id,r,power){
 r.buddy=id;r.power=power
 if(!b.care.enabled)return
 const x=boost(b,id)
 r.v*=1+x.launch;r.s.launch*=1+x.launch
 r.s.drag*=1-x.drag;r.s.boost*=1+x.push
}
