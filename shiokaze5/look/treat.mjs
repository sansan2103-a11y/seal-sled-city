import * as T from '../vendor/three.module.min.mjs'
import {cake} from './bites.mjs'
// A single reusable marker parented to the game's persistent scene.
export function marker(scene){
 const group=new T.Group();scene.add(group);group.visible=false
 const sweet=cake(group)
 sweet.scale.setScalar(5.2);sweet.visible=true
 const halo=new T.Mesh(new T.TorusGeometry(1.22,.075,6,32),new T.MeshBasicMaterial({color:0xffef86}))
 halo.position.y=.14
 group.add(halo)
 const sparkle=new T.Mesh(new T.OctahedronGeometry(.18),halo.material)
 sparkle.scale.y=2;sparkle.position.set(0,1.92,0);group.add(sparkle)
 return {hide(){group.visible=false},update(t,r,c,calm){
  group.visible=Boolean(t&&!t.taken&&r.status==='run'&&t.d>=r.d&&t.d-r.d<=135)
  if(!group.visible)return
  group.position.set(t.x,c.ground(t.d,t.x)+1.25+(calm?0:.09*Math.sin(.03*r.tick)),-t.d)
  group.rotation.y=Math.PI+Math.atan2(t.x-r.x,t.d-r.d+10)
  sparkle.rotation.y=calm?0:r.tick*.04
 },group}
}
