import {DT,step} from './ride.mjs?v=23'
const clip=(x,a,b)=>Math.max(a,Math.min(b,x))
// CSS pixels. Pull right to shoot left. Aim line and finger have opposite signs.
export function pullInput(dx,dy,width,height){
  const power=clip(dy/clip(.175*height,88,144),0,1)
  return {power,aim:clip(-dx/(width*.21),-1,1),ready:power>=.18}
}
export function steerInput(dx,width){
  return Math.sign(dx)*clip((Math.abs(dx)-7)/Math.max(1,.17*width-7),0,1)
}
// Use a new instance per run. Enqueue fire on button down. pause() discards queued input.
export function clock(ride,emit) {
  let acc=0,pending=false
  return {
    rocket(){if(ride.fuel&&ride.status==='run')pending=true},
    pause(){acc=0;pending=false},
    frame(seconds,steer=0) {
      acc+=clip(seconds,0,.1)
      while(acc>=DT-1e-12&&ride.status==='run'){
        step(ride,steer,pending,emit)
        pending=false
        acc=Math.max(0,acc-DT)
      }
      return ride.status==='run'?acc/DT:0
    }
  }
}
