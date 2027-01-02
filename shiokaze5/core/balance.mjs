import {earnedDiamond} from '../engine/diamond.mjs?v=26'
// Trial economy for Shiokaze v5. LV is the level BEFORE a purchase.
// Supports Lv.1–100 (907 diamonds total for a rocket from Lv.1).
const prices = Object.freeze([
  0,
  30,50,100,130,200,
  210,245,280,320,440,
  450,480,510,550,710,
  725,770,815,860,1050,
  1065,1120,1175,1230,1370,
  1390,1450,1510,1570,1750,
  1770,1840,1910,1980,2170,
  2190,2270,2350,2430,2650,
  2670,2760,2850,2940,3180,
  3200,3300,3400,3500
])
export const MAX_EQUIP_LEVEL = 100
export function cost(key,lv) {
  if(!['slingshot','sled','rocket','income'].includes(key)||!Number.isSafeInteger(lv)||lv<1)
    throw Error('invalid upgrade')
  if(lv>=MAX_EQUIP_LEVEL)return Infinity
  if(key==='rocket'){
    return Math.ceil((lv+(lv<=49?2:3))/6)
  }
  if(key==='income'){
    if(lv<=49)return Math.round(28*(1+.34*(lv-1)+.036*(lv-1)**2))
    const base49=Math.round(28*(1+.34*48+.036*48*48))
    return base49+(lv-49)*125+Math.floor((lv-50)/5)*120
  }
  if(lv<=49)return prices[lv]
  return 3500+(lv-49)*105+Math.floor((lv-50)/5)*140
}
// Last stage in the band, first clear, repeat clear. One shared record for both modes.
const gemBands=[[3,3,1],[5,5,2],[8,6,3],[11,8,4],[15,9,4],[19,10,5],[Infinity,12,6]]
export function stageRewardSpec(stageId=1){
  const st=Math.max(1,Math.floor(Number(stageId)||1))
  // Modest difficulty scaling (capped for 100-stage longevity) so おさかなUP remains the main multiplier.
  const fishUnit=Math.min(13,Math.round(7+(st-1)*.45))
  const clearBonus=st===1?32:Math.min(220,32+(st-1)*12)
  const baseCap=Math.min(620,260+(st-1)*24)
  const [,firstGems,repeatGems]=gemBands.find(row=>st<=row[0])
  return {stageId:st,fishUnit,clearBonus,baseCap,firstGems,repeatGems}
}
export function prize(r,previous) {
  if(!['goal','stop'].includes(r.status))throw Error('unfinished')
  const goal=r.status==='goal'
  const {fishUnit,clearBonus,baseCap,firstGems,repeatGems}=stageRewardSpec(r.stageId)
  // No repeatable flat fee. The original base is fully back by 300 m.
  const participation=Math.min(18,Math.floor(r.d*.06))
  const base=participation+Math.floor(r.d*.085)+r.fish*fishUnit+r.bells*2+(goal?clearBonus:0)
  const uraMult=r.ura?1.25:1
  // Scale cap modestly by stage while letting おさかなUP (up to x3.55 at Lv.100) shine without inflation.
  const coins=Math.round(Math.min(baseCap,base)*Math.min(3.6,r.s.pay)*uraMult)
  // Only a known, uncleared record qualifies. Winning never stacks the bell consolation.
  const crossed=Number.isSafeInteger(previous?.bestBells)&&previous.bestBells<3&&r.bells>=3
  const diamonds=goal?(previous?.finishes===0?firstGems:repeatGems):Number(crossed)
  return {coins,diamonds:diamonds+Number(earnedDiamond(r))}
}
