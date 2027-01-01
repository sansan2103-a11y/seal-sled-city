// Both physics engines and the upgrade preview use the same curves.
const level=n=>Math.min(100,Math.max(1,Math.floor(Number(n)||1)))
const gain=(n,k)=>1-Math.exp(-(Math.min(50,level(n))-1)/k)
const extra=n=>{const e=Math.max(0,level(n)-50);return e/(e+55)}
// Keep early master gains; add a late-game ramp and a bonus at
// 51/56/…/96. A cosmetic override never changes the actual level.
function master(n){
 const e=Math.max(0,level(n)-50)
 return .75*(e/50)**4+.25*(Math.ceil(e/5)/10)**3
}
function thrust(n){
 const steps=Math.min(49,level(n)-1)
 return 96+112*gain(n,6)+.06*steps+.4*Math.floor(steps/5)+84*extra(n)+10*master(n)
}
export function stats(u={}) {
 return {
  launch:20+14*gain(u.slingshot,10)+5.4*extra(u.slingshot)+.88*master(u.slingshot),
  drag:1.72-1.08*gain(u.sled,10)-.21*extra(u.sled)-.02*master(u.sled),
  boost:thrust(u.rocket),
  pay:1+1.85*gain(u.income,16)+1.65*extra(u.income)
 }
}
