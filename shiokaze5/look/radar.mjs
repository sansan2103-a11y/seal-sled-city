// Current positions only. No prediction, input changes or per-frame DOM creation.
import {deltaX} from '../engine/course.mjs?v=23'
export function radar(el,c){
 const pct=x=>(x+42)*100/84
 const rows=Array.from(el.children)
 let last=-1
 return function update(v,active){
  el.hidden=!active
  if(!active){last=-1;return}
  if(last>=0&&v.tick-last<4)return
  last=v.tick
  for(const [i,line] of rows.entries()){
   const row=c.traffic[v.nextTraffic+1-i]
   line.hidden=!row||row.d-v.d>136
   if(line.hidden)continue
   const {tunnel:t,period,w}=row
   const start=pct(-deltaX(row,0,v.tick)-w)
   const end=start+w*200/84
   line.style.backgroundImage='repeating-linear-gradient(90deg,#ff8753 '+start+'% '+end+'%,transparent '+end+'% '+(start+period*100/84)+'%)'
   const [lane,marker]=line.children
   lane.hidden=!t
   if(t){lane.style.left=pct(t.x-t.width/2+2.5)+'%';lane.style.width=(t.width-5)*100/84+'%'}
   marker.style.left=pct(v.x)+'%'
  }
 }
}
