import {guideEdge} from './brink.mjs?v=22'
import {guide} from './voyage.mjs?v=26'
import {trickAdvice} from './trick.mjs?v=28'
import {clip,ellipse,terrain} from '../core/map.mjs'
// [half-width, half-length, height] in metres. Gimmicks use the same shape in QA and play.
export const solids={house:[4.4,4.8,6.7],pine:[.84,.85,6.2],crate:[1.9,1.12,1.98],bank:[2.4,1.46,.95],wall:[3,3,5.8]}
export const fleet={order:[2.7,6,3.6,'注文特急'],rollingpin:[2.1,2.6,2.3,'巨大めん棒'],fryingpan:[2.35,4.2,2.0,'目玉焼きフライパン'],giantplate:[3.2,1.5,2.2,'巨大お皿'],butterstick:[2.6,1.4,2.4,'滑るバター棒'],toastcart:[7.0,1.5,3.4,'トースター列'],kerorin:[2.0,2.2,2.1,'ケロリン桶'],hinokibath:[2.35,2.5,2.8,'檜風呂桶'],rubberduck:[2.8,1.5,3.5,'巨大アヒル'],soapbar:[2.7,1.4,2.4,'つるつる石けん'],towelcart:[6.8,1.5,3.1,'タオル台車'],shopcart:[1.95,2.8,2.2,'暴走カート'],palletjack:[2.3,4.2,3.1,'特売パレット'],basketcar:[3.0,1.4,3.2,'かご台車'],carttrain:[7.2,1.5,3.1,'連結カート列'],bookcart:[2.0,3.0,2.4,'図書ワゴン'],vaultbox:[3.2,1.5,3.4,'巨大跳び箱'],chalkboard:[4.2,1.4,3.8,'移動黒板'],basketball:[2.6,1.3,3.5,'巨大バスケ球'],sedan:[2.05,3.3,2.3,'対向セダン'],truck:[2.35,5.4,3.6,'対向トラック'],sportscar:[2.0,3.1,1.9,'爆走スポーツ'],highwaybus:[2.4,6.2,3.8,'高速バス'],comet:[3.0,1.3,3.8,'ほうき星'],ufodisc:[3.8,1.4,3.9,'円盤UFO'],startrain:[7.6,1.5,3.4,'銀河鉄道'],cyberbike:[3.0,1.3,3.7,'電脳バイク'],laserdrone:[2.8,1.3,4.0,'レーザードローン'],holotrain:[7.4,1.5,3.3,'ホログラム特急'],fireball:[2.8,1.3,3.9,'マグマ火球'],magmacar:[4.0,1.4,3.6,'溶岩トロッコ'],lavadragon:[7.2,1.5,3.5,'溶岩竜'],tuna:[3.4,1.4,3.4,'まぐろ皿'],salmon:[3.4,1.4,3.4,'サーモン皿'],tamago:[3.2,1.4,3.4,'たまご皿'],shrimp:[6.6,1.5,3.4,'特大エビ天皿'],drone:[3.0,1.3,3.8,'天空ドローン'],starbird:[2.8,1.3,4.0,'星くず鳥'],railbeam:[6.8,1.5,3.3,'宙吊り列車'],cloud:[3.2,1.3,3.6,'雷雲'],griffin:[2.8,1.3,4.2,'風見鳥'],balloon:[3.8,1.4,4.2,'飛行船玉'],airship:[7.4,1.5,3.3,'天空戦艦'],jelly:[2.7,1.3,4.0,'大クラゲ'],shark:[3.6,1.3,3.6,'メカザメ'],diver:[2.5,1.3,4.2,'潜水艇'],whale:[7.4,1.5,3.3,'クジラ特急'],shuriken:[2.7,1.2,3.8,'大手裏剣'],scroll:[3.8,1.4,3.8,'巻物台車'],kagemusha:[2.6,1.3,4.2,'影武者'],palanquin:[7.2,1.5,3.3,'大名籠'],prism:[2.6,1.3,3.8,'水晶の刃'],mirror:[4.0,1.2,4.2,'動く鏡壁'],knight:[3.2,1.5,4.0,'チェス騎士'],chandelier:[7.2,1.5,3.3,'大シャンデリア'],gear:[3.1,1.4,3.6,'大歯車'],pendulum:[2.4,1.2,4.4,'振り子'],automaton:[3.8,1.5,3.5,'からくり車'],bellcar:[6.8,1.5,3.4,'鐘列車'],cup:[2.7,1.6,2.8,'回転カップ'],boo:[2.65,1.2,3.7,'おばけ'],float:[4.3,1.6,3.8,'パレード'],railcar:[7.6,1.5,3.2,'コースター'],tram:[8,1.48,3.48,'市電'],plow:[4,1.65,3,'除雪車'],cab:[2.6,1.13,1.95,'タクシー']}
const smooth=t=>t*t*(3-2*t)
const fade=(v,core,width)=>smooth(clip((width-Math.abs(v))/(width-core),0,1))
export function course(data){
 const {profile,goal:GOAL,patches,drifts}=data,EDGE=42
 function grade(d){
  if(data.brink)return -data.brink.slope*d
  if(data.magnet)return -data.magnet.slope*d
  if(data.glass)return -data.glass.slope*d
  for(let i=1;i<profile.length;i++)if(d<=profile[i][0]){
   const [a,h]=profile[i-1],[b,j]=profile[i]
   return h+(j-h)*smooth(clip((d-a)/(b-a),0,1))
  }
  return profile.at(-1)[1]
 }
 const tunnels=data.tunnels.map(([d,x,width,len,depth])=>({d,x,width,len,depth,deck:grade(d)}))
 function ground(d,x=0){
  let y=grade(d)
  for(const p of drifts)if(Math.abs(d-p[1])<p[3])y+=p[4]*Math.max(0,1-ellipse(x,d,p))**2
  for(const t of tunnels)if(Math.abs(d-t.d)<t.len)
   y-=t.depth*fade(d-t.d,7,t.len)*fade(x-t.x,t.width/2-5,t.width/2)
  return y
 }
 const surfaces=['slush','deep','ice']
 function surface(x,d){
  for(const k of surfaces)for(const p of patches[k])if(Math.abs(p[1]-d)<p[3]&&ellipse(x,d,p)<1)return k
  return 'snow'
 }
 const obstacles=[...(data.barriers??[])]
 for(const [type,list] of Object.entries(data.props)){
  const [w,l,h]=solids[type]
  for(const [x,d] of list)obstacles.push({type,d,x,w,l,h})
 }
 for(const t of tunnels)for(const side of [-1,1])obstacles.push({type:'pier',d:t.d,x:t.x+side*(t.width/2-1.6),w:1,l:3.5,h:7})
 obstacles.sort((a,b)=>a.d-b.d)
 const features=[]
 for(const [kind,list,width] of [['bell',data.bells,2.95],['fish',data.fish,3.1],['jump',data.jumps,4]])
  for(const [d,x,w=width,kick=0] of list)features.push({d,x,w,kind,kick})
 features.sort((a,b)=>a.d-b.d)
 const traffic=data.traffic.map(([type,d,speed,phase,period])=>{
  const [w,l,h,label]=fleet[type]
  return {type,d,speed,phase,period,w,l,h,label,base:grade(d),tunnel:tunnels.find(t=>t.d===d)}
 }).sort((a,b)=>a.d-b.d)
 const bridges=data.bridges??[]
 function hasFloor(d,x,margin=data.id>=13?0:.35){
  if(!bridges.length)return true
  for(const b of bridges){
   if(data.id>=13?d>=b.d0&&d<b.d1:d>b.d0&&d<b.d1){
    if(!b.spans.length)return false
    const t=(d-b.d0)/(b.d1-b.d0)
    for(const [l0,r0,l1=l0,r1=r0] of b.spans){
     const lo=l0+(l1-l0)*t-margin,hi=r0+(r1-r0)*t+margin
     if(x>=lo&&x<=hi)return true
    }
    return false
   }
  }
  return true
 }
 const oncoming=(data.oncoming??[]).map(([type,x,d0,d1,speed,phase,spacing])=>{
  const [w,l,h,label]=fleet[type]
  return {type,x,d0,d1,speed,phase,spacing,w,l,h,label}
 })
 return {...data,GOAL,EDGE,ground,grade,terrain,surface,features,obstacles,traffic,oncoming,tunnels,bridges,hasFloor}
}
// Signed longitudinal separation to nearest oncoming vehicle in a lane (cars travel toward smaller d).
export function deltaDOncoming(lane,d,tick){
 const dd=d-lane.phase+lane.speed*tick/120
 return dd-lane.spacing*Math.round(dd/lane.spacing)
}
// Signed horizontal separation to nearest periodic vehicle, including when travelling left.
export function deltaX(a,x,tick){
 const dx=x-a.phase-a.speed*tick/120
 return dx-a.period*Math.round(dx/a.period)
}
export function contact(a,x,y,tick){
 const t=a.tunnel
 if(t&&Math.abs(x-t.x)<t.width/2){
  if(y+2.25<=a.base-.5)return 'under'
  if(y<a.base)return 'pier'
 }
 if(Math.abs(deltaX(a,x,tick))<=a.w+.73)return y>a.base+a.h?'over':a.type
 return 'gap'
}
export function advice(c,r){
 if(c.brink)return guideEdge(c,r)
 if(c.magnet||c.glass)return trickAdvice(c,r)
 const alert=c.kaiten?.notice(r)
 if(alert)return alert
 if(c.voyage){const tip=guide(c,r),next=c.traffic[r.nextTraffic];if(tip&&(!next||next.d-r.d>60))return tip}
 if(c.onsen){const msg=c.onsen.notice(r);if(msg)return msg}
 if(c.oncoming?.length&&!c.voyage?.rush){
  let best=null,bestDist=145
  for(const lane of c.oncoming){
   if(r.d<lane.d0-80||r.d>lane.d1||Math.abs(r.x-lane.x)>lane.w+2.8)continue
   const rel=-deltaDOncoming(lane,r.d,r.tick)
   const dist=rel>=0?rel:rel+lane.spacing
   if(dist>2&&dist<bestDist&&r.d+dist<=lane.d1){bestDist=dist;best=lane}
  }
  if(best)return '⚠ 正面から '+best.label+'！ '+Math.round(bestDist)+' m（左右へ避けて）'
 }
 const a=c.traffic[r.nextTraffic]
 if(!a||a.d-r.d>Math.min(124,Math.max(65,r.v*3.5)))return ''
 return a.label+' '+(a.speed>0?'→':'←')+'  '+Math.max(0,Math.round(a.d-r.d))+' m'+(a.tunnel?'　地下道 '+(a.tunnel.x<0?'左':'右'):'')
}
