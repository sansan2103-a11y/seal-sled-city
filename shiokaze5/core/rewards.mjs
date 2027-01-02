// Pure reference rules for the side course. Storage and migration are UI concerns.
// Use the saved upgrade levels unchanged. The trial must never write the live v1 key.
const kinds=['slingshot','sled','income','rocket']
import {cost,prize,stageRewardSpec} from './balance.mjs?v=22'
export {cost,prize,stageRewardSpec}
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
    const r=op.ride, p=prize(r,s)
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
