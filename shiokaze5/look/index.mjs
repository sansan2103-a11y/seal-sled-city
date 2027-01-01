import {district} from './dawn.mjs?v=20'
import {combine} from './batch.mjs'
import {groundArt,sky} from './surface.mjs'
import {port} from './port.mjs'
import {ground,features} from '../core/map.mjs'
import {makeTrain,disposeModel} from '../core/visuals.mjs?v=20'
import {followCamera} from '../core/smooth.mjs?v=10'
import {effects} from './motion.mjs?v=10'
export function winter(T,scene,camera,{lite=false,reduced=false}={}){
 const node=new T.Group(),floor=groundArt(T,lite),city=port(T,lite),dome=sky(T),train=makeTrain(T)
 const follow=followCamera(T,camera,ground),flow=effects(T,lite,reduced)
 const old={fog:scene.fog,bg:scene.background,far:camera.far,fov:camera.fov}
 // Keep distant harbor landmarks (ferris wheel, clock tower, cable bridge) readable in lite mode.
 scene.fog=new T.Fog(0xc8e8ff,lite?58:42,lite?332:343)
 scene.background=new T.Color(0xc8e8ff)
 camera.far=420;camera.updateProjectionMatrix()
 const hemi=new T.HemisphereLight(0xfffcfa,0xadcdec,1.98),sun=new T.DirectionalLight(0xffeed5,2.23)
 sun.position.set(-50,73,34)
 node.add(floor.group,city.group,dome,train.node,hemi,sun,flow.group);scene.add(node)
 const decor=district(T,{id:1,ground},lite,reduced);node.add(decor.group)
 const moving=[],ball=new T.SphereGeometry(.5,14,9),rod=new T.CylinderGeometry(.5,.5,1,12)
 const materials=new Map(),tempAssets=new Set()
 for(const f of features)if(f.kind!=='jump'){
  const o=new T.Group()
  function part(g,c,x,y,z,w,h,d,angle=0){
   if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.39,emissive:c,emissiveIntensity:.16}))
   const a=new T.Mesh(g,materials.get(c));a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.z=angle;o.add(a)
  }
  const y=ground(f.d,f.x),w=f.w
  if(f.kind==='bell'){
   part(new T.TorusGeometry(.935,.06,9,36),0xffba1e,0,0,0,w,w,w)
   part(ball,0xe52e20,0,.08,0,1.48,1.34,1.48)
   part(rod,0xffdf7e,0,-.43,0,1.42,.18,1.42)
   part(rod,0xffc23e,0,.83,0,.45,.31,.45)
   part(rod,0x1e4979,0,-.83,0,.074,.83,.074)
   part(new T.BoxGeometry(),0xe94c26,0,-1.4,0,.39,.89,.12,-.18)
  }else{
   part(ball,0x0086ed,0,0,0,2.18,1.23,.83)
   part(ball,0x1047ad,1.04,0,0,1.03,1.03,.39,.6)
   part(ball,0xfff7d9,-.06,-.27,0,1.72,.69,.72)
   part(ball,0xffffff,-.55,.11,.36,.39,.39,.21)
   part(ball,0x1e3550,-.59,.13,.45,.22,.22,.14)
   part(ball,0xffaa29,.19,.02,.37,.65,.35,.22,.34)
   part(ball,0xffaa29,.16,.52,0,.59,.51,.2,.3)
  }
  for(const a of combine(T,o))tempAssets.add(a)
  const base=y+(f.kind==='bell'?w:2.22)
  o.position.set(f.x,base,-f.d);node.add(o);moving.push({o,f,base})
 }
 const cars=train.node.children.filter(o=>o.isGroup)
 for(const car of cars){
  for(const a of combine(T,car))tempAssets.add(a)
  car.userData.mats=[car.children[0].material]
 }
 for(const o of train.node.children)if(o.isMesh){tempAssets.delete(o.geometry);tempAssets.delete(o.material)}
 for(const a of tempAssets)a.dispose()
 tempAssets.clear();materials.clear()
 let zoom=0
 function reset(){follow.reset();zoom=0;flow.reset()}
 function update(v,dt,{rider,idle=false,pull=0,aim=0}={}){
  dt=Math.max(0,Math.min(dt,.08));decor.update(v);city.update(v);floor.update(v,rider?.node.position)
  train.update(v.tick);train.node.visible=v.d>466-(lite?217:336)&&v.d<491
  const under=v.d>462.8&&v.d<481&&Math.abs(v.x)>24
  // Train backing beam and deck are direct children.
  for(const o of train.node.children)if(o.isMesh)o.visible=!under
  for(const o of cars){
   const fade=under&&Math.abs(o.position.x-v.x)<9
   for(const m of o.userData.mats)if(m.transparent!==fade){
    m.transparent=fade;m.opacity=fade?.095:1;m.depthWrite=!fade;m.needsUpdate=true
   }
  }
  for(const {o,f,base} of moving){
   o.visible=v.d<f.d+1&&f.d<v.d+(lite?164:231)
   if(o.visible)o.position.y=base+(reduced?0:.11*Math.sin(.036*v.tick+f.d))
  }
  follow.update(v,dt)
  const target=reduced?0:Math.min(8,Math.max(0,(v.v-13)*.39))+(v.burn>0?5:0)-pull*3
  zoom+=(target-zoom)*(1-Math.exp(-dt*6))
  // Elevated sightline at launch fades with distance. Uses distance, never a frame counter.
  const start=1-T.MathUtils.smoothstep(v.d,0,27)
  if(start>0){
   camera.position.y+=5.15*start;camera.position.z+=4.1*start
   camera.rotation.x-=.138*start
   camera.rotation.y-=aim*.075*start
  }
  camera.fov=58+zoom;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  dome.position.copy(camera.position)
  flow.update(v,dt,camera,rider,idle)
 }
 return {node,update,reset,signal:flow.signal,instances:city.instances,dispose(){
   floor.dispose();city.dispose();flow.dispose();disposeModel(node)
   scene.fog=old.fog;scene.background=old.bg;camera.far=old.far;camera.fov=old.fov;camera.updateProjectionMatrix()
 }}
}
