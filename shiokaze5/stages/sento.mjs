// 月見湯 / stage 19. Coordinates in metres, time at 120 Hz.
const barriers=[]
const block=(d,x,w,type='faucetWall',h=5.6,l=2.4)=>barriers.push({type,d,x,w,l,h})
function screen(d,gaps){
 let left=-44
 for(const [a,b] of [...gaps,[44,44]]){
  if(a>left)block(d,(left+a)/2,(a-left)/2,d===3300?'finishSento':'sentoGate',11.6,1.6)
  left=b
 }
}
screen(73,[[-32,-9],[9,32]])
block(205,-23,5);block(243,24,6,'lockerPillar')
screen(401,[[-36,-20],[-5,13]])
block(511,-4,6);block(556,29,5)
screen(692,[[-25,-8],[14,32]])
block(784,0,9,'lockerPillar')
screen(924,[[-35,-17],[8,25]])
block(1108,-20,4.4)
screen(1270,[[-37,-21],[-15,1],[20,36]])
block(1353,6,4)
block(1691,0,6,'lockerPillar')
screen(1784,[[-24,-8],[17,34]])
block(1901,25,6);block(1950,-27,4)
screen(2054,[[-36,-20],[-5,10]])
block(2152,-5,6,'lockerPillar')
screen(2310,[[-22,-7],[13,29]])
block(2456,20,4);block(2520,3,7)
screen(2610,[[-37,-20],[5,20],[24,36]])
block(2681,-6,4)
screen(3050,[[-25,-7],[15,31]])
block(3162,1,6,'lockerPillar')
screen(3300,[[-9,9]])
const traffic=[["rubberduck",166,8,27,32],["soapbar",333,-8,16,54],["rubberduck",603,-17.5,13,32],["rubberduck",641,8,48.5,54],["towelcart",862,11,0,32],["rubberduck",1210,-12.75,21.5,46],["soapbar",1728,12.25,5.5,54],["rubberduck",2006,8.25,48.5,54],["towelcart",2250,-14.5,11,32],["rubberduck",2390,9.25,9,54],["rubberduck",2570,-15.75,25.5,40],["rubberduck",3106,-11.75,41.5,42]]
const profile=[[0,0],[40,-5],[106,-14]]
let altitude=-14
traffic.forEach((row,i)=>{
 const d=row[1]
 altitude-=[7,16,28,4,21,39,46,27,26,16,17,59][i]
 profile.push([d-7,altitude],[d+7,altitude])
})
profile.push([3160,altitude-6],[3275,altitude-15],[3350,altitude-19])
// Each consecutive pair describes a banked pool rim. The open centre has no static floor.
const bridges=[]
function rim(...pts){
 pts=pts.map(([d,a,b,w])=>[d,a,b,w*.68])
 for(let i=1;i<pts.length;i++){
  const [d0,l,r,w]=pts[i-1],[d1,a,b,v]=pts[i]
  bridges.push({d0,d1,spans:[[l-w,l+w,a-v,a+v],[r-w,r+w,b-v,b+v]]})
 }
}
rim([944,-26,16,10],[1014,-34,29,7.8],[1090,-32,32,7],[1178,-14,18,9])
rim([1420,-31,28,10],[1505,-28,34,7.3],[1590,-34,29,7.8],[1620,-31,26,9])
rim([2732,-29,30,10],[2820,-34,21,7],[2898,-28,32,7.8],[2960,-32,29,8])
rim([296,-18,21,11],[396,-28,5,9],[493,-19,16,8.5],[560,-9,17,11])
rim([700,-16,21,11],[776,-30,29,9],[851,-18,19,10])
rim([2314,-14,21,10],[2392,-23,31,8.4],[2475,-32,8,9],[2557,-21,22,9],[2608,-28,15,10])
bridges.push({d0:3180,d1:3203,spans:[]})
const tubs=[{a:1420,b:1620,x:-9,to:15},{a:2732,b:2960,x:12,to:-14}]
const cap=t=>Math.max(0,Math.min(1,t)),ease=t=>t*t*(3-2*t)
function tubX(o,d){return o.x+(o.to-o.x)*ease(cap((d-o.a)/(o.b-o.a)))}
function support(r){
 for(const q of tubs){
  if(r.d<q.a||r.d>=q.b+1)continue
  if(r.d<q.a+1&&Math.abs(r.x-q.x)<=5.7&&!r.air)r.bathDeck=q.a
  if(r.bathDeck===q.a){
   if(Math.abs(r.x-tubX(q,r.d))<=6.55)return true
   r.bathDeck=0
  }
 }
 return false
}
const jets=[// d, direction, cycle, phase, start x, end x
 [283,1,425,80,-42,3],[477,-1,345,10,0,42],[720,1,410,133,-42,-4],
 [1306,-1,320,31,-12,42],[1818,1,296,102,-42,-3],[1931,-1,360,18,-10,42],
 [2111,1,325,37,-42,12],[2353,-1,294,71,0,42],[2642,-1,319,20,3,42],[3012,1,285,100,-42,4]]
function pulse(j,tick){
 const phase=(tick+j[3])%j[2]/j[2]
 return {strength:cap(Math.min((phase-.43)*10,(1-phase)*10)),warn:phase>=.16&&phase<.43}
}
const streams=[[101,260,-19,0],[408,579,-28,-19],[449,563,15,17],[744,777,26,29],[777,825,29,23],[1192,1340,-14,-9],[1698,1890,22,9],[2090,2228,-26,-18],[2361,2475,-20,-32],[2475,2535,-32,-24],[2996,3168,-20,-15]]
const vents=[[1848,0,364,120],[1985,17,378,45],[2095,-13,310,108],[2194,3,329,142]]
function heat(v,tick){
 const t=(tick+v[3])%v[2]/v[2]
 return {steam:cap(Math.min((t-.35)*12,(1-t)*9)),warn:t>=.09&&t<.35}
}
function flow(r){
 const {x,d,tick}=r
 let turn=0,acc=0
 for(const q of tubs)if(d>=q.a&&d<q.b&&r.bathDeck===q.a){
  const centre=tubX(q,d)
  turn=(tubX(q,d+.5)-centre)*2*r.v+(centre-x)*1.4;acc=2.15
 }
 for(const j of jets)if(Math.abs(j[0]-d)<=15&&x>=j[4]&&x<=j[5]){
  const s=pulse(j,tick).strength
  turn+=j[1]*18*s;acc-=2.6*s
 }
 for(const [a,b,u,v] of streams)if(d>=a&&d<=b&&Math.abs(x-u-(v-u)*(d-a)/(b-a))<=5){
  acc+=1.92;turn+=(v-u)/(b-a)*r.v
 }
 for(const q of vents)if(Math.abs(d-q[0])<=12&&Math.abs(x-q[1])<=7)acc-=9*heat(q,tick).steam
 return {turn,acc}
}
function notice(r){
 const d=r.d
 if(d>3095&&d<3175)return '月見の大ジャンプ ｜ 左右の朱色の台へ'
 for(const q of tubs)if(d>q.a-90&&d<q.b){
  if(d<q.a)return '金の桶は'+(q.x<0?'左':'右')+'寄り ｜ 外周も通れる'
  if(r.bathDeck===q.a)return '桶に乗った！ 指をゆるめて流れに任せよう'
 }
 for(const q of vents)if(d>=q[0]-59&&d<q[0]+10&&Math.abs(r.x-q[1])<10){
  const v=heat(q,r.tick)
  if(v.steam||v.warn)return v.warn?'蒸気の予告 ｜ 赤い格子の外へ':'熱い蒸気！ 格子は危険'
 }
 if(d>884&&d<950)return '大浴場 ｜ 左右の縁に沿って曲がろう'
 for(const j of jets)if(d>j[0]-74&&d<j[0]+13&&r.x>=j[4]-5&&r.x<=j[5]+5){
  const t=pulse(j,r.tick)
  return (t.strength?'放水中！':t.warn?'放水予告':'シャワー')+(j[1]>0?' 右に流れる →':' ← 左に流れる')
 }
 return ''
}
const bells=[[110,-17],[1018,30],[1830,22],[2865,27]]
const jumps=[[845,-18,5.2,12.3],[845,19,5.8,12.3],[1195,-14,6,11.8],[2233,-18,6,12.6],[3091,21,5.8,12],[3172,-15,6.6,13.6],[3172,17,6.4,13.6]]
const patches={ice:[[-27,470,5,30],[29,784,4,14],[-31,1030,5,24],[33,1510,5,36],[-20,1890,6,29],[21,2192,7,26],[-28,2520,6,54],[25,2780,3,15]],
deep:[[14,188,6,23],[8,378,3,17],[12,609,8,33],[-28,1154,5,19],[4,1864,6,32],[22,2043,5,22],[-26,2426,3,14],[1,3014,8,25]],slush:[]}
const fish=[[94,19],[106,17],[118,16],[130,14],[142,13],[154,11],[288,-9],[300,-19.9],[312,-21.2],[324,-22.2],[336,-23.2],[348,-24.2],[441,-28],[453,-27],[465,-26],[477,-25],[489,-24],[501,-23],[513,-15.8],[600,1],[612,5],[624,8],[636,12],[648,15],[660,19],[753,-26.1],[765,-28.3],[777,-29],[789,-27.7],[801,-25.8],[813,-19],[966,20],[978,23],[990,25],[1002,28],[1014,30],[1042,-33],[1054,-32],[1066,-32],[1078,-31],[1090,-31],[1290,-9],[1302,-9],[1314,-9],[1326,-10],[1338,-10],[1462,31],[1474,31],[1486,31],[1498,32],[1510,32],[1522,32],[1660,16],[1672,17],[1684,18],[1696,20],[1708,21],[1720,22],[1905,4],[1917,1],[1929,-2],[1941,-6],[1953,-9],[2091,-26],[2103,-25],[2115,-24],[2127,-23],[2139,-22],[2151,-21],[2354,23],[2366,25],[2378,26],[2390,28],[2402,29],[2482,-30.9],[2494,-28.6],[2506,-25],[2518,-25],[2530,-26],[2542,-27],[2790,-32],[2802,-32],[2814,-32],[2826,-32],[3014,-14],[3026,-15],[3038,-16],[3050,-17],[3062,-18],[3232,-16],[3244,-13],[3256,-9],[3268,-6],[3280,-3]]
export default {id:19,title:'銭湯',name:'月見湯・あひる急流',theme:'dusk',goal:3350,
 brief:'湯船に落ちたらアウト！ 金の桶に乗って、赤い格子の蒸気をよけよう',
 barriers,traffic,profile,bridges,bells,jumps,fish,patches,tunnels:[],drifts:[],props:{},oncoming:[],
 onsen:{vents,heat,jets,pulse,tubs,tubX,support,flow,streams,notice}}
