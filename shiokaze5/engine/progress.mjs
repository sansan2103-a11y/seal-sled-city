// Pure adapter for Antigravity. Owns neither localStorage nor the existing v4 wallet.
import {prize} from '../core/rewards.mjs?v=23'
const natural=n=>Number.isSafeInteger(n)&&n>=0
export function blank(){return {best:0,bestBells:0,finishes:0,bestTicks:0}}
export function unlocked(id,records){
 return id===1||Boolean(records[id-1]?.finishes>0)
}
export function finish(c,r,records){
 if(!unlocked(c.id,records))throw Error('stage locked')
 const old=records[c.id]??blank()
 if(![old.best,old.bestBells,old.finishes,old.bestTicks].every(natural)||old.best>c.goal||
   old.bestBells>Math.max(c.bells.length,64)||(!old.finishes)!==(!old.bestTicks))throw Error('invalid record')
 if(r.stageId!==c.id||!['goal','stop'].includes(r.status)||!(r.d>=0&&r.d<=c.goal)||
   (r.status==='goal')!==(r.d===c.goal)||!natural(r.bells)||r.bells>c.bells.length||
   !natural(r.fish)||r.fish>c.fish.length+c.bells.length*3||!natural(r.tick)||!r.tick)throw Error('mismatched ride')
 const win=r.status==='goal'
 const updated={
  best:Math.max(old.best,win?c.goal:Math.floor(r.d)),
  bestBells:Math.max(old.bestBells,r.bells),finishes:old.finishes+Number(win),
  bestTicks:win?Math.min(old.bestTicks||Infinity,r.tick):old.bestTicks
 }
 return {records:{...records,[c.id]:updated},payout:prize(r,old),first:win&&!old.finishes}
}
