// Pure reference rules for the side course. Storage and migration are UI concerns.
// Use the saved upgrade levels unchanged. The trial must never write the live v1 key.
const kinds=['slingshot','sled','income','rocket']
export function cost(key,lv) {
  if(!kinds.includes(key)||!Number.isSafeInteger(lv)||lv<1)throw Error('invalid upgrade')
  if(lv>=50)return Infinity
  if(key==='rocket')return 1+Math.floor((lv-1)/3)
  return Math.round((key==='income'?28:30)*(1+.34*(lv-1)+.036*(lv-1)**2))
}
export function prize(r) {
  if(!['goal','stop'].includes(r.status))throw Error('unfinished')
  const goal=r.status==='goal'
  return {coins:Math.round((18+Math.floor(r.d*.085)+r.fish*7+r.bells*2+(goal?32:0))*r.s.pay),
    diamonds:Number(r.bells>=3)+Number(goal)}
}
// Input is the trial record, never a live-save object. Revisions are optimistic checks,
// not cross-tab locking. Store the entire next record in a single serialized write.
export function newRecord() {
  return {schema:1,revision:0,coins:0,diamonds:0,upgrades:{slingshot:1,sled:1,income:1,rocket:1},
    best:0,bestBells:0,finishes:0,bestTicks:0}
}
export function valid(s) {
  const natural=x=>Number.isSafeInteger(x)&&x>=0
  return s?.schema===1&&[s.revision,s.coins,s.diamonds,s.best,s.bestBells,s.finishes,s.bestTicks].every(natural)
    &&((s.finishes===0)===(s.bestTicks===0))&&s.best<=800&&s.bestBells<=10&&kinds.every(k=>natural(s.upgrades?.[k])&&s.upgrades[k]>=1)
}
export function change(s,expected,op){
  if(!valid(s)||expected!==s.revision)throw Error('stale or damaged')
  const n={...s,upgrades:{...s.upgrades},revision:s.revision+1}
  if(op.type==='finish'){
    const r=op.ride, p=prize(r)
    n.coins+=p.coins;n.diamonds+=p.diamonds
    n.best=Math.max(s.best,Math.round(r.d));n.bestBells=Math.max(s.bestBells,r.bells)
    if(r.status==='goal'){
      n.finishes++
      n.bestTicks=s.bestTicks?Math.min(s.bestTicks,r.tick):r.tick
    }
  }else if(op.type==='buy'){
    const k=op.key,c=cost(k,s.upgrades[k]),wallet=k==='rocket'?'diamonds':'coins'
    if(n[wallet]<c)throw Error('locked')
    n[wallet]-=c;n.upgrades[k]++
  }else throw Error('unknown operation')
  if(!valid(n))throw Error('invalid result')
  return n
}
