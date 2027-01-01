// Validated on the shared surface of both modes, at least 24 m from snack slots.
export const veins=Object.freeze({
 1:[[212,-22],[286,11],[336,14],[424,-10],[619,15],[704,-5]],
 2:[[291,-12],[432,16],[579,15],[701,13],[828,-14],[960,7]],
 3:[[371,0],[538,4],[713,-4],[881,-14],[1051,-14],[1216,0]],
 4:[[450,-26],[634,-15],[856,9],[1073,-16],[1286,-26],[1496,4]],
 5:[[502,-12],[701,13],[939,9],[1194,-12],[1416,15],[1645,-7]],
 6:[[523,13],[798,-11],[1064,-15],[1325,-22],[1557,-11],[1837,-1]],
 7:[[614,7],[881,19],[1171,28],[1451,20],[1732,-16],[2006,-29]],
 8:[[676,30],[994,26],[1298,8],[1595,3],[1920,-6],[2232,-13]],
 9:[[744,-30],[1087,-23],[1425,16],[1770,15],[2108,21],[2450,16]],
 10:[[821,-13],[1208,-23],[1578,-18],[1962,-15],[2317,-29],[2712,-25]],
 11:[[729,12],[1068,18],[1400,21],[1754,16],[2062,-19],[2406,-27]],
 12:[[755,13],[1103,-20],[1451,14],[1800,-23],[2146,-13],[2504,18]],
 13:[[795,-18],[1151,22],[1527,-9],[1899,17],[2257,29],[2625,2]],
 14:[[842,9],[1227,24],[1627,15],[2010,-8],[2372,-21],[2730,-20]],
 15:[[908,15],[1325,6],[1705,-23],[2114,-28],[2523,-17],[2931,21]],
 16:[[848,20],[1238,-4],[1629,-26],[2033,16],[2410,25],[2845,-11]],
 17:[[821,4],[1188,-8],[1545,-12],[1985,-13],[2354,-22],[2717,16]],
 18:[[861,23],[1258,18],[1654,-14],[2057,-30],[2447,-19],[2844,24]],
 19:[[910,-24],[1296,28],[1752,20],[2114,14],[2472,-23],[2964,-13]],
 20:[[927,7],[1388,12],[1781,27],[2208,9],[2645,1],[3063,-10]],
})
export const chance=.25
export function rollDiamond(id,rng=Math.random){
 const row=veins[id]
 if(!row?.length||rng()>=chance)return null
 const [d,x]=row[Math.floor(rng()*row.length)]
 return {id,d,x,taken:false}
}
export function earnedDiamond(r){
 const t=r.diamond
 return Boolean(t&&t.id===r.stageId&&r.d>=t.d&&veins[t.id]?.some(([d,x])=>x===t.x&&d===t.d))
}
// Sample at the crossing in simulation time. Collection is provisional until
// the ordinary finish transaction succeeds. No extra wallet writes.
export function withDiamond(course,t,notify=()=>{}){
 if(!t)return course
 return {ground:course.ground,DT:course.DT,step(r,steer,fire,emit){
  const d=r.d,x=r.x,y=r.y
  course.step(r,steer,fire,emit)
  if(t.taken||r.diamond||r.stageId!==t.id||d>=t.d||r.d<t.d||r.status!=='run')return
  const a=(t.d-d)/(r.d-d),px=x+(r.x-x)*a,py=y+(r.y-y)*a,h=py-course.ground(t.d,px)
  if(Math.abs(px-t.x)>2.1||h>2.7||h<-.6)return
  t.taken=true
  r.diamond={id:t.id,d:t.d,x:t.x}
  notify()
 }}
}
