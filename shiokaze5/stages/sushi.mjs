// 満腹すし丸 • one shop, three ways to travel. All lengths are metres.
// +x to the right. Distances are positive. Animation and contact share a 120 Hz clock.
const barriers=[]
const post=(type,d,x,w,l=2,h=9)=>barriers.push({type,d,x,w,l,h})
function arch(d,gaps,type='sushiArch'){
 let end=-44
 for(const [a,b] of [...gaps,[44,44]]){
  if(a>end)post(type,d,(end+a)/2,(a-end)/2,1.7,11)
  end=b
 }
}
arch(80,[[-31,-8],[8,31]])
post('teacupPillar',198,0,5)
post('soyBottle',310,-26,4);post('teacupPillar',342,24,4)
arch(452,[[-36,-21],[-9,8],[20,35]])
post('soyBottle',591,-12,5)
arch(730,[[-31,-14],[6,20]])
post('teacupPillar',860,-20,4);post('teacupPillar',874,23,4)
arch(990,[[-14,0],[16,32]])
post('soyBottle',1104,11,4)
arch(1215,[[-36,-23],[-8,9],[24,35]])
post('teacupPillar',1356,-22,4);post('soyBottle',1440,2,5)
arch(1550,[[-26,-11],[5,21]])
post('teacupPillar',1685,-12,5);post('soyBottle',1736,26,4)
arch(1840,[[-36,-22],[0,14]])
post('teacupPillar',1960,7,5)
arch(2080,[[-17,-2],[19,33]])
post('soyBottle',2220,-23,4);post('teacupPillar',2290,10,4)
arch(2390,[[-36,-22],[-5,9],[25,36]])
post('teacupPillar',2532,0,4)
arch(2640,[[-22,-9],[9,22]])
arch(2810,[[-8,8]],'finishSushi')
const traffic=[["tuna",253,8.25,15,52],
 ["salmon",392,-8,24,36],
 ["tamago",645,18,18.5,44],
 ["shrimp",932,-17,0.5,52],
 ["salmon",1280,-9,28.5,50],
 ["tuna",1500,8,28,40],
 ["tamago",1776,-9.5,6,50],
 ["shrimp",2010,18,33.5,34],
 ["salmon",2170,-8,36.5,52],
 ["tuna",2480,11,19.5,52],
 ["tamago",2590,-10.5,9,52]]
// The central track is the shortcut. Its trains come towards the rider.
const oncoming=[['order',0,485,628,17,119,204],['order',0,765,902,15,19,177],
 ['order',0,1590,1688,22,92,192],['order',0,2110,2250,19,41,187]]
const profile=[[0,0],[42,-4],[230,-32],[247,-32.808],[259,-32.808],[386,-50.825],[398,-50.825],[420,-52],[590,-63],[639,-69.898],[651,-69.898],[780,-97],[926,-88.292],[938,-88.292],[1130,-119],[1274,-125.921],[1286,-125.921],[1494,-162.778],[1506,-162.778],[1640,-157],[1770,-176.305],[1782,-176.305],[1850,-184],[2004,-209.193],[2016,-209.193],[2040,-211],[2164,-208.845],[2176,-208.845],[2240,-208],[2400,-231],[2474,-238.751],[2486,-238.751],[2570,-248],[2584,-249.656],[2596,-249.656],[2680,-267],[2770,-267],[2850,-274]]
// A single mandatory finale. Recovery drains have a bypass on either side.
const bridges=[
 {d0:1862,d1:1896,spans:[[-42,-18],[9,42]]},
 {d0:2274,d1:2298,spans:[[-42,-16],[1,42]]},
 {d0:2680,d1:2702,spans:[]},
 {d0:2702,d1:2850,spans:[[-27,27]]}
]
const drains=bridges.slice(0,2)
const jumps=[[914,-8,6,11.9],[914,9,5,11.9],[1855,4,5,12.5],[1991,-14,5.6,11.9],[2267,-9,4.8,13.7],[2673,-15,6.5,12.6],[2673,15,6.5,12.6]]
const bells=[[124,-17],[553,13],[1162,0],[1638,16],[2520,-16]]
const patches={ice:[[-16,383,6,40],[14,820,6,52],[24,1060,7,46],[-17,1510,6,46],[15,1712,7,38],[-30,2149,6,49],[19,2460,7,53]],
 deep:[[14,304,8,30],[26,581,8,34],[-25,796,9,30],[-7,1074,7,34],[18,1414,9,40],[-26,1662,7,48],[-14,2044,8,27],[26,2242,7,45],[0,2442,9,37]],slush:[]}
// Three racetracks of gold plates; 4 m boarding radius. Forward ride on the left.
const rings=[{d:320,dir:1},{d:1390,dir:-1},{d:2500,dir:1}]
const belts=[[106,425,1],[486,900,-1],[1238,1524,-1],[1582,1815,1],[2099,2350,-1],[2412,2610,1]]
const knives=[{d:1044,x:-8,p:390,t:22},{d:1148,x:19,p:314,t:172},{d:1308,x:10,p:364,t:201},{d:1518,x:-18,p:335,t:90},{d:2210,x:25,p:323,t:218},{d:2430,x:2,p:330,t:127}]
export function lift(b,tick){
 const t=((tick+b.t)%b.p)/b.p
 return Math.max(0,Math.min(1,t<.25?0:t<.4?(t-.25)/.15:t<.90?1:(1-t)*10))
}
export function knifeLight(b,tick){
 const u=((tick+b.t)%b.p)/b.p
 return u<.4||u>=.9?'red':u>.62?'amber':'open'
}
export function plate(o,i,tick){
 const a=i*Math.PI/3-o.dir*tick*.002
 return {x:15*Math.cos(a),d:o.d+61*Math.sin(a),push:3.6*o.dir*Math.sin(a)}
}
export function current(x,d,tick){
 let turn=0,acc=0,kind=''
 for(const [a,b,sign] of belts)if(d>=a&&d<b){
  if(Math.abs(Math.abs(x)-15)<5){
   const go=x*sign<0
   acc=go?1.6:-1.16;kind=go?'tail':'head'
  }
  break
 }
 for(const o of rings)if(Math.abs(o.d-d)<66)for(let i=0;i<6;i++){
  const p=plate(o,i,tick)
  if((x-p.x)**2+(d-p.d)**2<16){turn=p.push;acc=3.6;kind='gold';break}
 }
 for(const [, ,a,b] of oncoming)if(d>=a&&d<b&&Math.abs(x)<3.6){kind='express';acc=2.7}
 for(const b of drains){
  if(d<b.d0-60||d>b.d1)continue
  const centre=(b.spans[0][1]+b.spans[1][0])/2
  const pull=Math.min(1,Math.max(0,(d-b.d0+60)/45))*Math.max(0,1-Math.abs(x-centre)/27)
  turn+=Math.sign(centre-x)*pull*10
  if(pull>.08)kind='drain'
 }
 return {turn,acc,kind}
}
function cut(r,z){
 if(r.y<z-1.5)return false
 return knives.find(b=>Math.abs(r.d-b.d)<=1.75&&Math.abs(r.x-b.x)<=9.73&&r.y-z+2.25>=8*lift(b,r.tick+1))
}
function notice(v){
 const b=knives.find(b=>b.d>v.d-1&&b.d<v.d+84&&Math.abs(b.x-v.x)<15)
 if(b)return '包丁 '+Math.round(Math.max(0,b.d-v.d))+'m '+({red:'赤・横へ！',amber:'黄・まもなく切る',open:'緑・通過可'})[knifeLight(b,v.tick)]
 for(const g of drains)if(v.d>g.d0-84&&v.d<g.d0)return '皿の回収口 ｜ 外へ切るか赤い台へ'
 if(v.d>2580&&v.d<2674)return '船盛りへ ｜ 左右の赤い台でジャンプ'
 return ''
}
const fish=[]
// Curving strings signal destinations without forcing lane selection.
for(const [d,x,y,n] of [[91,11,20,6],[180,-17,-14,7],[356,5,-1,5],[476,9,14,6],[682,-17,-21,5],[833,10,9,5],[1020,19,28,5],[1180,-26,-29,4],[1320,16,17,6],[1541,-18,-15,6],[1732,13,7,5],[1935,-20,-14,6],[2094,26,23,4],[2268,20,29,5],[2450,-18,-15,5],[2709,14,3,6]])
 for(let j=0;j<n;j++)fish.push([d+13*j,Math.round(x+(y-x)*j/(n-1))])
export default {id:12,title:'回転寿司',name:'満腹すし丸',goal:2850,theme:'dusk',
 brief:'金皿で加速！ 包丁の信号と注文特急に注意。最後は赤い台から船盛りへ',
 profile,barriers,traffic,bridges,oncoming,bells,fish,jumps,patches,drifts:[],props:{},tunnels:[],
 kaiten:{current,cut,notice,rings,belts,knives,plate,lift,knifeLight}}
