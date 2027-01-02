import {start,step,DT,pace} from '../core/ride.mjs?v=23'
// Waypoints are QA steering input only. Never import or steer with them in gameplay.
export const plans={
 straight:[],
 west:[[53,-10],[141,-22],[213,-22],[243,-22],[260,-16],[300,0],[348,-16],[370,-10],[397,-11],[452,-10],[515,-6],[580,-16],[602,-19],[630,-13],[660,-12],[683,-9],[730,0],[775,4]],
 east:[[54,10],[85,17],[168,18],[224,19],[261,9],[296,12],[326,13],[363,15],[401,19],[452,15],[491,9],[548,20],[589,23],[644,9],[688,10],[745,16],[776,4]],
 westCut:[[53,-10],[141,-22],[213,-22],[243,-22],[266,-16],[320,-16],[348,-16],[385,-33],[416,-30],[488,-32],[505,-30],[540,-8],[589,-18],[625,-14],[680,-10],[720,-13],[770,4]],
 eastCut:[[54,10],[85,17],[168,18],[224,19],[261,9],[296,12],[326,13],[364,22],[405,32],[483,31],[524,21],[589,23],[644,9],[688,10],[745,16],[776,4]]
}
export function drive({plan='straight',lv=1,sd=lv,rk=1,pull=1,aim=0,fire=Infinity,offset=0}={}){
 const r=start({slingshot:lv,sled:sd,rocket:rk},pull,aim),trace=[],events=[]
 const log=(kind,a)=>events.push([kind,Math.round(a.d),+a.x.toFixed(1),+a.v.toFixed(1)])
 const path=Array.isArray(plan)?plan:plans[plan]
 let j=0
 while(r.status==='run'&&r.tick<120*130){
   if(r.tick%12===0)trace.push([r.tick,r.d,pace(r.v),r.y,r.x])
   while(j<path.length-1&&r.d>=path[j][0])j++
   const [to,x]=path[j]??[0,0],[from,prev]=path[j-1]??[0,0]
   const look=Math.min(1,Math.max(0,(r.d+Math.max(2,.30*r.v)-from)/Math.max(1,to-from)))
   const target=prev+(x-prev)*look+offset
   const steer=path.length?Math.min(1,Math.max(-1,(target-r.x-.125*r.dx)*.29)):0
   step(r,steer,r.d>=fire,log)
 }
 if(r.status==='run')throw Error('timeout')
 return {...r,events,trace,sec:+(r.tick*DT).toFixed(2)}
}
