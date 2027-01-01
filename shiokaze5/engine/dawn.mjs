// All measures in metres, time in 120 Hz ride ticks. Only transient ride state.
const abs=Math.abs, sin=Math.sin,pi=Math.PI
export const tideLane={buoys:[[77,-13],[140,-21],[208,-25],[271,-10],[317,0],[365,9],[545,-20],[585,-15],[701,11],[747,8]]}
export function harbour(r){
 if(r.air)return 0
 for(const [d,x] of tideLane.buoys)if(abs(d-r.d)<4.5&&abs(Math.abs(r.x)-Math.abs(x))<4.8){
   if(r.flag!==d){
     r.flags=(r.flags||0)+1;r.flag=d
     if(r.flags%2===0)r.sail=d+34
   }
   break
 }
 return r.d<r.sail ? .94 : 0
}
export const lift=(d,t)=>.5-.5*Math.cos(pi*2*t/452+d)
export const bellY=(d,t)=>Math.max(0,lift(d,t)*7.5-.65)
export const wind=(a,t)=>a[2]*(.72+.28*sin(t*.013+a[0]))
export const beam=(d,t)=>lift(d,t)>.43
const inside=(r,d,x,w)=>abs(d-r.d)<3.6&&abs(r.x-x)<w
function collect(r,rows,w,fx){
 for(const [d,x] of rows)if(r.lastItem!==d&&inside(r,d,x,w)){r.lastItem=d;fx(d);break}
}
export function breeze(c,r){
 const m=c.dawn,{d,x,tick:t}=r
 let acc=0,turn=0
 if(m.lamps){
  collect(r,m.lamps,4.7,z=>r.light=z+128)
  if(d<r.light)acc=r.surface==='deep'||r.surface==='slush'?2.35:.56
 }
 if(m.rings){
  collect(r,m.rings,4.8,z=>{r.chain=z<r.expires?Math.min(3,r.chain+1):1;r.expires=z+135;r.spark=z+28})
  if(d<r.spark)acc=r.chain*.84
 }
 if(m.blizzard){
  for(const a of m.blizzard)if(d>a[0]&&d<a[1]){
   const safe=abs(x-a[3])<5.5
   turn=safe?0:wind(a,t);acc=safe?.58:-.7
  }
 }
 if(m.candles){
  collect(r,m.candles,4.5,z=>r.lantern=z+205)
  for(const [z,p] of m.haunts)if(abs(d-z)<10&&abs(x-p)<7)acc=d<r.lantern?2:-5
 }
 if(m.keys){
  collect(r,m.keys,4.7,z=>r.wound=z+158)
  if(d<r.wound)acc=1.08
 }
 if(m.mirrors)for(const [a,b]of m.mirrors){
  if(d>a-3&&d<a+3&&abs(x)>5){r.mark=a;r.sign=Math.sign(x)}
  if(abs(d-b)<11&&abs(x)<5)acc=-4
 }
 if(m.scrolls){
  collect(r,m.scrolls,4.6,z=>{r.shadow=true;r.escape=0})
 }
 if(m.pearls){
  collect(r,m.pearls,5.3,z=>r.bubble=z+186)
  for(const a of m.currents)if(d>a[0]&&d<a[1]){
   const sway=wind(a,t)*Math.sin(pi*(d-a[0])/(a[1]-a[0]))
   if(d<r.bubble)acc=.83
   else {turn=8*sway;acc=r.dx*sway>2?1.3:-.64}
  }
 }
 if(m.storms)for(const [z,p]of m.storms)if(abs(d-z)<17)acc=abs(p-x)<5?1.8:-2.4
 if(m.stars)collect(r,m.stars,5,z=>{r.starlight=true})
 return {acc,turn}
}
export function obstacle(c,r,h){
 if(h< -1.5)return
 const m=c.dawn,{x,d}=r,t=r.tick+1
 if(m.hammers)for(const [z,p] of m.hammers)if(inside(r,z,p,7.5)&&h+1.85>=bellY(z,t)&&h<bellY(z,t)+5.8)return 'toll'
 if(m.mirrors)for(const [a,b]of m.mirrors){
  if(abs(d-b)<2.1&&abs(x)>5&&(r.mark!==a||Math.sign(x)===r.sign))return 'lunar'
 }
 if(m.traps)for(const [z,p]of m.traps)if(abs(d-z)<2.32&&abs(x-p)<8.4&&h<3.8&&r.escape!==z&&beam(z,t)){if(!r.shadow)return "tripwire";r.shadow=false;r.escape=z}
}
// A star supports the sled briefly after it leaves a railing, never over a full jump.
export function catchEdge(c,r){
 if(!c.dawn?.stars||r.air||!c.bridges.some(b=>b.spans.length&&r.d>b.d0&&r.d<b.d1))return false
 if(!(r.d<r.grace)&&r.starlight){r.starlight=false;r.grace=r.d+28}
 return r.d<r.grace
}
export function notice(c,r){
 const {d,x,tick:t}=r,m=c.dawn
 if(m.lamps&&r.light>d)return '雪灯り ｜ 深雪の抵抗を軽減　'+Math.ceil(r.light-d)+' m'
 if(m.rings&&r.expires>d)return '雪の輪 '+r.chain+' / 3　'+(r.chain===3?'連続加速！':'次の輪へ')
 for(const a of m.blizzard||[])if(d>a[0]-65&&d<a[1])return (a[2]<0?'← 左へ吹く風':'右へ吹く風 →')+' ｜ '+(a[3]<0?'左':'右')+'の青い帯へ'
 if(m.haunts&&r.lantern>d)return '灯火あり ｜ おばけの霧で加速'
 if(m.haunts?.some(([z])=>z>d&&z-d<82))return '紫の霧をよけよう'
 for(const [z]of m.hammers||[])if(d>z-94&&d<z)return '大鐘 ｜ 中央を避けるか、鐘が上がる間に'
 if(r.wound>d)return 'ぜんまい加速中'
 for(const [a,b]of m.mirrors||[])if(d>a-75&&d<b){
   if(r.mark===a)return (r.sign===1?'月を取得　左の太陽へ':'太陽を取得　右の月へ')
   return d>a+3?'中央の金の道へ':'太陽か月を選んで、次は反対の印へ'
 }
 if(m.traps?.some(([z])=>d>z-98&&d<z))return r.shadow?'分身あり ｜ 赤い罠を一度通過できる':'赤い罠をよけよう'
 if(r.bubble>d)return '真珠の泡 ｜ 海流を防ぐ　'+Math.ceil(r.bubble-d)+' m'
 for(const [a,b,s] of m.currents||[])if(d>a-62&&d<b)return s<0?'← 左への海流':'右への海流 →'
 for(const [z]of m.gusts||[])if(d>z-90&&d<z)return '羽根に乗って上昇！'
 for(const [z,p]of m.storms||[])if(d>z-80&&d<z)return '雷雲 ｜ '+(p<0?'左':'右')+'の青い帯へ'
 if(m.stars){
  if(r.grace>d)return '星の足場 ｜ 橋に戻ろう'
  if(c.bridges.some(b=>!b.spans.length&&d<b.d0&&d>b.d0-96))return '大渓谷 ｜ 赤いジャンプ台へ'
  if(r.starlight)return '星の救助あり ｜ 橋のふちで有効'
 }
 return ''
}
