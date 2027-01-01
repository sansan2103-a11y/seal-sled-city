// A continuous surface, measured in metres. d is distance down the valley, not a route ID.
export const GOAL=800, EDGE=42
export const clip=(v,a,b)=>Math.max(a,Math.min(b,v))
export const profile=[[0,0],[24,-1],[110,-24],[225,-8],[308,-31],[380,-24],[466,-48],[545,-34],[630,-59],[713,-52],[800,-72]]
export function grade(d){
 for(let i=1;i<profile.length;i++){
   const [b,y]=profile[i],[a,x]=profile[i-1]
   if(d<=b){const t=clip((d-a)/(b-a),0,1);return x+(y-x)*t*t*(3-2*t)}
 }
 return -72
}
// Elliptic patches. No lane centres, snap-to-path, random obstacle spawns, or invisible shortcuts.
export const drifts=[
 // x,d,half width,half length,height
 [-18,81,20,58,-2.1],[19,107,19,72,2.3],[4,167,11,45,2.8],
 [-27,216,19,74,-3.5],[24,245,17,63,2.9],[8,304,17,51,-2.7],
 [-26,367,19,60,3],[26,392,21,63,-2.4],[-24,539,20,54,-2],
 [22,576,22,51,2.4],[3,644,19,54,2.6],[-19,713,21,80,-2.3],[29,742,15,46,2.6]
]
export const ellipse=(x,d,[cx,cd,w,l])=>((x-cx)/w)**2+((d-cd)/l)**2
export function ground(d,x=0){
 let y=grade(d)
 for(const p of drifts){
  if(Math.abs(d-p[1])>p[3])continue
  const k=1-ellipse(x,d,p)
  if(k>0)y+=p[4]*k*k
 }
 const t=clip((Math.abs(x)-19)/9,0,1),b=clip(1-((d-466)/51)**2,0,1)
 y-=t*t*(3-2*t)*b*b*5.8
 y+=.095*Math.max(0,Math.abs(x)-36)**2
 return y
}
export const patches={
 ice:[[-10,51,6,22],[-17,90,6,25],[-22,137,8,30],[18,171,7,35],[-23,207,6,29],
 [7,249,8,27],[14,284,6,22],[-17,324,9,37],[16,362,6,36],[4,404,7,30],
 [-11,431,5,18],[17,434,5,21],[-6,510,8,28],[25,562,8,42],
 [-15,575,7,27],[-20,610,7,24],[5,651,7,26],[-11,689,7,28],[18,728,8,42],[3,772,11,24]],
 deep:[[2,73,5,18],[30,100,9,24],[-1,187,10,31],[33,227,9,61],[-31,286,10,29],
 [1,334,8,32],[-30,432,12,27],[32,490,12,26],[-32,500,11,27],[2,550,9,21],
 [-30,660,11,29],[15,620,9,41],[35,747,10,50]],
 // shallow slush visibly marks both underpasses
 slush:[[-34,466,12,14],[34,466,12,14]]
}
export function surface(x,d){
 for(const kind of ['slush','deep','ice']){
  const list=patches[kind]
  for(let i=0;i<list.length;i++){const p=list[i];if(Math.abs(d-p[1])<=p[3]&&ellipse(x,d,p)<1)return kind}
 }
 return 'snow'
}
export const terrain={ice:.48,snow:1,deep:2.16,slush:1.52}
export const rail={d:466,halfDepth:1.5,halfSled:1.05,roof:grade(466)+3.45}
export const features=[
 ['bell',53,-10,2.8],['fish',54,10,3.5],['jump',95,0,7,5.3],['fish',101,18,3.5],
 ['bell',141,-22,3.2],['bell',168,18,3.2],['fish',196,28,3],
 ['fish',244,-15,3],['bell',261,9,3.3],['jump',296,12,5,6.2],['fish',319,-24,3],
 ['bell',348,-16,3.3],['fish',364,22,3.6],['fish',405,32,3.3],['fish',416,-30,3.2],
 ['jump',452,-10,3.9,10.6],['jump',452,15,3.1,10.6],
 ['fish',483,31,3.5],['fish',488,-32,3.5],['bell',515,-6,3.5],['fish',547,24,3],
 ['bell',589,23,3.3],['bell',602,-19,3.4],['jump',630,-13,4,6.2],
 ['fish',652,11,3.6],['bell',683,-9,3.7],['fish',734,-24,3.5],
 ['bell',745,16,3.2],['jump',773,4,7,5.5]
].map(([kind,d,x,w,kick=0])=>({kind,d,x,w,kick}))
export const obstacles=[]
function add(type,points,w,l,h){
 for(const [x,d] of points)obstacles.push({type,x,d,w,l,h})
}
add('house',[[-33,79],[31,137],[8,211],[-7,257],[31,318],[-32,356],[2,374],[-18,546],[36,603],[-5,626],[27,697],[-30,752]],4.4,4.8,6.7)
add('pine',[[-22,57],[22,69],[-8,122],[11,130],[-32,163],[32,189],[-12,197],[-34,242],[22,269],[-24,295],[2,315],[23,337],[-6,351],[-26,390],[29,373],[-18,417],[-3,431],[23,430],[-19,502],[7,527],[13,568],[-31,581],[0,586],[19,661],[-22,675],[4,707],[34,721],[-18,762]],.68,.75,6.2)
add('crate',[[0,153],[-16,240],[22,305],[-29,330],[6,397],[3,499],[29,523],[13,607],[-3,665],[8,756]],1.9,1.12,1.98)
add('bank',[[12,97],[-29,182],[3,233],[-1,281],[-15,371],[11,423],[17,504],[-29,568],[29,649],[-14,732]],2.4,1.46,.95)
add('pier',[[-23,466],[23,466]],1.05,1.55,6.6)
obstacles.sort((a,b)=>a.d-b.d)
