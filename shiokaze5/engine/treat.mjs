// Distances in metres. Each set is checked against both QA demonstration paths.
// No waypoint, pick-up or position is ever used to steer a player.
export const spots=Object.freeze({
 16:[[101,-22],[330,-17],[555,-12],[795,-20],[1040,-20],[1270,-19],[1555,-14],[1782,-16]],
 15:[[101,0],[259,-20],[489,0],[707,14],[890,-9],[1078,-20],[1224,-12],[1386,-9]],
 14:[[101,0],[257,-20],[485,0],[697,14],[880,-9],[1060,-20],[1202,-12],[1363,-9]],
 13:[[101,0],[253,-20],[473,0],[673,15],[849,-10],[1014,-20],[1300,-7],[1455,17]],
 12:[[101,0],[251,-20],[465,0],[653,15],[826,-9],[973,-20],[1262,-1],[1414,18]],
 11:[[103,-10],[239,-20],[441,0],[640,19],[791,-10],[935,-20],[1203,-8],[1341,18]],
 10:[[100,-24],[330,-2],[660,-10],[910,-4],[1160,-3],[1380,-3],[1620,4],[1860,-3]],
 9:[[100,-24],[330,-2],[660,-10],[910,-4],[1140,-13],[1360,15],[1580,-14],[1820,-21]],
 8:[[100,-24],[330,-2],[660,-10],[910,-3],[1240,15],[1440,-14],[1680,-21],[1930,-22]],
 7:[[100,-24],[330,-3],[660,-10],[920,-13],[1120,16],[1300,-14],[1540,-21],[1790,-22]],
 6:[[110,-24],[320,-2],[610,-13],[850,-14],[1050,16],[1240,-15],[1460,-20],[1690,-22]],
 5:[[230,-19],[340,12],[440,-19],[690,13],[1020,0],[1110,18],[1430,-8],[1620,8]],
 1:[[180,-22],[240,15],[310,-3],[360,15],[400,-11],[520,15],[580,-16],[680,10]],
 2:[[200,-18],[260,15],[390,-17],[450,13],[570,12],[760,13],[840,-14],[950,9]],
 3:[[180,-19],[220,12],[370,-2],[480,18],[570,-10],[850,-15],[970,18],[1110,14]],
 4:[[180,-15],[300,13],[500,-9],[530,5],[800,6],[870,-16],[1070,15],[1260,14]]
})
export const chance=.5
export function roll(id,rng=Math.random){
 const row=spots[id]
 if(!row||rng()>=chance)return null
 const [d,x]=row[Math.floor(row.length*rng())]
 return {id,d,x,taken:false}
}
// The old and new physics states straddle d. Sample at the exact crossing,
// independent of the display refresh rate. Flying high over a cake is a miss.
export function withTreat(c,t,notify=()=>{}){
 if(!t)return c
 return {ground:c.ground,DT:c.DT,step(r,steer,fire,emit){
  const d=r.d,x=r.x,y=r.y
  c.step(r,steer,fire,emit)
  if(t.taken||d>=t.d||r.d<t.d||r.status!=='run')return
  const a=(t.d-d)/(r.d-d),px=x+(r.x-x)*a,py=y+(r.y-y)*a
  if(Math.abs(px-t.x)>1.9||py-c.ground(t.d,px)>2.15)return
  t.taken=true;r.treat={id:t.id,d:t.d,x:t.x}
  notify()
 }}
}
export function earnedTreat(r){
 const t=r.treat
 return Boolean(t&&t.id===r.stageId&&r.d>=t.d&&spots[t.id]?.some(([d,x])=>x===t.x&&d===t.d))
}
