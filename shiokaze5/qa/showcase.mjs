// Showcase mode ONLY. Do not ship this input generator in normal play.
import {plans} from './drive.mjs?v=23'
import * as ride from '../core/ride.mjs?v=23'
export function showcase(key='east'){
 const path=plans[key]
 let j=0
 function step(r,steer,fire,log){
   while(j<path.length-1&&r.d>=path[j][0])j++
   const [to,x]=path[j],[from,prev]=path[j-1]??[0,0]
   const u=Math.min(1,Math.max(0,(r.d+Math.max(2,.30*r.v)-from)/Math.max(1,to-from)))
   const target=prev+(x-prev)*u
   ride.step(r,Math.min(1,Math.max(-1,(target-r.x-.125*r.dx)*.29)),r.d>=114,log)
 }
 return {step,ground:ride.ground,DT:ride.DT}
}
