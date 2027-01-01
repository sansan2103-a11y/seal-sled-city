import {harbour} from '../engine/dawn.mjs?v=20'
// Shiokaze open field. All gameplay and graphics share the same XY terrain.
import {clip,ground,grade,GOAL,EDGE,rail,features,obstacles,surface,terrain} from './map.mjs'
export {ground,grade,GOAL,EDGE,rail,features,obstacles,surface,terrain}
export const DT=1/120
const level=n=>clip(Math.floor(Number(n)||1),1,100)
const gain=(n,k)=>1-Math.exp(-(Math.min(50,level(n))-1)/k)
const extra=n=>{const e=Math.max(0,level(n)-50);return e/(e+55)}
export function stats(u={}) {
  return {
    launch:20+14*gain(u.slingshot,10)+5.4*extra(u.slingshot),
    drag:1.72-1.08*gain(u.sled,10)-.21*extra(u.sled),
    boost:96+112*gain(u.rocket,6)+84*extra(u.rocket),
    pay:1+1.85*gain(u.income,16)+1.65*extra(u.income)
  }
}
export function start(u={},pull=1,aim=0){
  const s=stats(u)
  return {stageId:1,s,tick:0,d:0,x:0,dx:0,y:0,dy:0,air:false,v:s.launch*(.40+.60*clip(pull,0,1)),
    aim:clip(aim,-1,1),fuel:true,burn:0,spent:0,stuck:0,status:'run',bells:0,fish:0,mats:0,next:0,surface:'snow',hit:new Set(),rail:'approach',cause:null}
}
// v is stored momentum expressed as an equivalent speed. Keep the last
// meters moving, then ease smoothly to rest. Use pace(v) for visuals.
export function pace(v){
  if (v>=8) return v
  const u=clip(v/8,0,1)
  return 8*(u+2.6*u*(1-u)**3)
}
export function step(r, steer=0, fire=false, emit=()=>{}) {
  if(r.status!=='run')return
  const dt=DT, old=r.d,oldY=r.y,oldX=r.x
  if(fire&&r.fuel){
    r.fuel=false;r.burn=90;r.stuck=0
    // A late rescue should beat burning all the fuel at full speed.
    r.spent=r.s.boost*(.64+.66*clip((20-r.v)/13,0,1))
    emit('ignite',r)
  }
  const intent=clip(steer+r.aim*clip(1-old/64,0,1),-1,1)
  const rolling=pace(r.v)
  const tx=intent*Math.min(21,rolling*.64)
  r.dx+=(tx-r.dx)*(1-Math.exp(-dt/(r.air ? .32 : r.surface==='ice' ? .23 : .125)))
  r.x=clip(r.x+r.dx*dt,-EDGE,EDGE)
  if(Math.abs(r.x)===EDGE)r.dx=0
  const ds=Math.min(GOAL-old,Math.sqrt(Math.max(.38*rolling**2,rolling**2-Math.min(r.dx**2,.62*rolling**2)))*dt)
  const length=Math.hypot(ds,r.x-oldX)
  r.d+=ds
  const z=ground(r.d,r.x)
  r.surface=surface(r.x,r.d)
  // Arcade energy per unit mass. Convert potential once; never add downhill
  // acceleration a second time. In flight y is in world coordinates.
  const friction=r.air ? .11 : r.s.drag*terrain[r.surface]+.00039*r.v*r.v+.20*Math.abs(intent)
  let energy=r.v*r.v/2-friction*length
  energy+=harbour(r)*length
  if(!r.air)energy+=9.81*(ground(old,oldX)-z)
  if(r.burn>0){energy+=r.spent/90;r.burn--}
  r.v=Math.min(44,Math.sqrt(Math.max(0,2*energy)))
  if(r.air) {
    r.y+=r.dy*dt-9*dt*dt;r.dy-=18*dt
    if(r.y<=z){r.air=false;r.dy=0;r.y=z;emit('land',r)}
  } else r.y=z
  function stop(cause,kind,ob){
    r.cause=cause;r.status='stop';r.burn=0;r.v=0;r.dx=0;r.tick++
    emit(kind,r,ob);emit('stop',r)
  }
  // Minimum obstacle depth is 1.5 m, max step 0.37 m. Small props absorb momentum only once.
  for(const ob of obstacles){
    if(ob.d>r.d+6)break
    if(Math.abs(ob.d-r.d)>ob.l+1.05||Math.abs(ob.x-r.x)>ob.w+.73||r.hit.has(ob))continue
    if(r.y-z>ob.h)continue
    r.hit.add(ob)
    if(ob.type==='bank'){r.v*=.55;emit('bump',r,ob)}
    else {stop(ob.type,'crash',ob);return}
  }
  // Side channels dip under the elevated rail deck. Keep the player volume under the deck.
  const front=rail.d-rail.halfDepth-rail.halfSled, rear=2*rail.d-front
  if(old<=rear&&r.d>=front&&r.rail==='approach'){
    const yAt=d=>oldY+(r.y-oldY)*clip((d-old)/Math.max(ds,1e-10),0,1)
    const over=Math.min(yAt(front),yAt(rear))>rail.roof
    const under=Math.min(Math.abs(oldX),Math.abs(r.x))>=25&&Math.max(oldY,r.y)+2.25<grade(466)-.38
    if(!over&&!under){
      r.rail='hit';stop('train','trainHit');return
    }
    if(r.d>rear){r.rail=under?'under':'clear';emit(under?'underpass':'trainClear',r)}
  }
  while(r.next<features.length&&features[r.next].d<=r.d){
    const f=features[r.next++]
    if(Math.abs(r.x-f.x)>f.w)continue
    if(f.kind==='bell'){r.bells++;r.v=Math.min(44,Math.hypot(r.v,Math.sqrt(f.d<200?79:46)))}
    if(f.kind==='fish')r.fish++
    if(f.kind==='jump'){
      if(r.air||r.v<5)continue
      r.air=true;r.dy=f.kick+clip((r.v-16)*.08,-.6,1.6)
    }
    emit(f.kind,r,f)
  }
  r.tick++
  if(r.d>=GOAL){r.status='goal';emit('goal',r);return}
  if(r.v<1.2&&!r.air&&!r.burn){
    if(!r.stuck)emit('coast',r)
    if(++r.stuck>=(r.fuel?132:36)){r.cause='coast';r.status='stop';emit('stop',r)}
  }else r.stuck=0
}
