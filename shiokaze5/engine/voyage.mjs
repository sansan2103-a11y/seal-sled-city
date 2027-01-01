// Distances and all clocks shared with the renderer. State only lives on a single ride.
const min=Math.min,max=Math.max,abs=Math.abs,sat=x=>Math.max(0,Math.min(1,x)),S=Math.sin
const ease=x=>{const t=sat(x);return t*t*(3-2*t)}
export const trainX=(a,d)=>a[2]+(a[3]-a[2])*ease((d-a[0])/(a[1]-a[0]))
export const heat=(a,t)=>.5+.5*S(t*6.2831853/a[3]+a[0])
export const swing=(a,t)=>a[1]+a[2]*S(t*6.2831853/a[3]+a[0])
export function merging(a,t){
 const u=((t+a[0])%476)/476
 return {x:a[1]+(a[2]-a[1])*(ease((u-.22)/.22)-ease((u-.70)/.22)),d:a[0]+23*Math.cos(2*Math.PI*u),signal:u<.44?1:u>=.49&&u<.92?-1:0}
}
export function board(c,r){
 for(const a of c.voyage.trains||[]){
  if(r.d<=a[0]||r.d>=a[1])continue
  if(!r.air&&r.d-a[0]<.5&&abs(r.x-a[2])<=6)r.express=a[0]
  if(r.express===a[0]&&abs(trainX(a,r.d)-r.x)<6.6)return true
  r.express=0
 }
 return false
}
export function forces(c,r){
 const m=c.voyage,{x,d,tick}=r
 let acc=0,turn=0
 if(m.tides){
  for(const a of m.tides)if(abs(a[0]-d)<21&&abs(a[1]-x)<a[2])acc+=heat(a,tick)>.58&&!(r.chill>d)?-8.8:1.4
  for(const a of m.cool)if(abs(d-a[0])<8&&abs(x-a[1])<5){r.chill=d+178;acc=2.2}
 }
 if(m.trains){
  for(const a of m.trains)if(r.express===a[0]&&d<a[1]){
   const centre=trainX(a,d);turn=2*r.v*(trainX(a,d+.5)-centre)+1.7*(centre-x);acc=2.45
  }
  for(const [z,p] of m.orbits)if(abs(z-d)<68)turn+=max(-11,min(11,(p-x)*.6))*(1-abs(z-d)/68)
 }
 if(m.switches)for(const [p,q,s] of m.switches){
  if(abs(p-d)<10&&abs(abs(x)-20)<7){r.code=Math.sign(x)*s;r.source=p;acc=1.3}
  if(abs(q-d)<15&&abs(x)<5)acc=-6.2
 }
 if(m.boosts)for(const [a,b,u] of m.boosts)if(d>=a&&d<=b&&abs(x-u)<4)acc=1.75
 if(m.classes)for(const [a,b,u] of m.classes)if(d>=a&&d<=b&&abs(x-u)<8)acc=1.84
 if(m.fruit){
  for(const [z,p,k] of m.fruit)if(abs(d-z)<4&&abs(x-p)<5){r.cart=(r.cart||0)|k;acc=3}
  if(abs(m.checkout-d)<29&&abs(x)<8&&r.cart===7)acc=3.5
 }
 if(m.pans&&r.surface==='ice')turn=5.7*S(d*.018)
 return {turn,acc}
}
export function danger(c,r,h){
 const m=c.voyage,{x,d}=r,t=r.tick+1
 if(h< -1.5)return
 if(m.switches)for(const [p,q,s] of m.switches)if(abs(d-q)<=2.05&&abs(x)>5&&!(r.source===p&&r.code===Math.sign(x)*s))return 'polarity'
 if(m.fruit&&abs(d-m.checkout)<=2.7&&abs(x)<9&&r.cart!==7)return 'register'
 if(m.swings)for(const a of m.swings)if(abs(d-a[0])<3.6&&abs(x-swing(a,t))<3.33&&h<5.3)return 'bellhammer'
 if(m.rollers)for(const a of m.rollers)if(abs(d-a[0])<3.2&&abs(x-swing(a,t))<6.73&&h<3.8)return 'pastry'
 if(m.merges)for(const a of m.merges)if(abs(d-a[0])<29){
  const o=merging(a,t)
  if(abs(o.d-d)<4.35&&abs(x-o.x)<2.78&&h<2.3)return 'merger'
 }
}
export function guide(c,r){
 const m=c.voyage,{d,x}=r
 if(m.tides&&r.chill>d)return '❄ 冷却中　あと '+Math.ceil(r.chill-d)+'m'
 if(m.switches)for(const [p,q,s] of m.switches)if(p-88<d&&d<q){
  if(r.source!==p)return d<p+10?'△ か □ のパネルを踏む':'中央の白い細道へ'
  return (r.code<0?'青 △':'桃 □')+(r.code*s<0?'　左へ':'　右へ')+' ｜ 中央は減速'
 }
 for(const [a,b,p] of m.trains||[])if(a-95<d&&d<b)return d<a?'乗車口は'+(p<0?'左寄り':'右寄り')+'の金の屋根':'星の渡り線 ｜ 屋根では指をゆるめよう'
 if(m.fruit&&d<m.checkout+2)return '買い物 '+[(r.cart&1)?'🍎':'＿',(r.cart&2)?'🍊':'＿',(r.cart&4)?'🍇':'＿'].join(' ')+'　'+(r.cart===7?'中央レジ開通':d>2828?'外側レジへ':'３種で中央へ')
 for(const [p,u] of m.merges||[])if(p>d-20&&p<d+112&&abs(x-u)<23)return '合流注意 ｜ ウインカーの方向を確認'
 for(const a of m.swings||[])if(a[0]>d&&a[0]<d+95&&abs(a[1]-x)<18)return '大時計 ｜ 振り子の反対側へ'
 for(const a of m.pans||[])if(a>d&&a<d+92)return (a===3129?'中央の':'左右の')+'フライパンでジャンプ'
 return ''
}
