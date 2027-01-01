// Trial economy for Shiokaze v5. LV is the level BEFORE a purchase.
// Keep internal currency fields for compatibility with existing adventure books.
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
export function cost(key,lv) {
  if(!['slingshot','sled','income','rocket'].includes(key)||!Number.isSafeInteger(lv)||lv<1)
    throw Error('invalid upgrade')
  if(lv>=50)return Infinity
  if(key==='rocket')return Math.ceil(lv/3)+Number(lv>=3)
  if(key==='income')return Math.round(28*(1+.34*(lv-1)+.036*(lv-1)**2))
  return prices[lv]
}
export function prize(r,previous) {
  if(!['goal','stop'].includes(r.status))throw Error('unfinished')
  const goal=r.status==='goal'
  // No repeatable flat fee. The original base is fully back by 300 m.
  const participation=Math.min(18,Math.floor(r.d*.06))
  const base=participation+Math.floor(r.d*.085)+r.fish*7+r.bells*2+(goal?32:0)
  // Prevent unreviewed longer stages or multiplier increases from flooding a shared wallet.
  const coins=Math.round(Math.min(260,base)*Math.min(2.2,r.s.pay))
  // First 3 bells in a city and finish on the same ride = one gem total.
  // No history means no bonus. Do not alter the book format.
  const crossed=Number.isSafeInteger(previous?.bestBells)&&previous.bestBells<3&&r.bells>=3
  return {coins,diamonds:Number(goal||crossed)}
}
