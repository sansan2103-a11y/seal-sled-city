// Attach both elastic bands to the same two points of the moving cradle.
// Coordinates are world metres. The stand stays in its original place on release.
export function mount(T,rider,sling){
 const geo=new T.CylinderGeometry(.044,.044,1,9)
 const mat=new T.MeshStandardMaterial({
  color:sling.bandColor??0xbd3827,
  ...(sling.bandColor?{emissive:sling.bandColor,emissiveIntensity:.35}:{})
 })
 const bands=sling.anchors.map(()=>{const o=new T.Mesh(geo,mat);sling.node.add(o);return o})
 const a=new T.Vector3(),b=new T.Vector3(),axis=new T.Vector3(0,1,0)
 function update(v,pull=0,aim=0,idle=false){
  sling.node.visible=v.d<2.45
  for(const o of sling.bands)o.visible=false
  if(!sling.node.visible)return
  for(let i=0;i<bands.length;i++){
   const m=bands[i]
   m.visible=idle||v.d<.72
   if(!m.visible)continue
   sling.anchors[i].getWorldPosition(a)
   b.set(i===0?-.56:.56,.39,1.03)
   rider.node.localToWorld(b)
   sling.node.worldToLocal(a);sling.node.worldToLocal(b)
   m.position.lerpVectors(a,b,.5)
   b.sub(a);m.scale.set(1-.2*pull,b.length(),1-.2*pull)
   m.quaternion.setFromUnitVectors(axis,b.normalize())
  }
 }
 return {update,dispose(){bands.forEach(o=>o.removeFromParent());geo.dispose();mat.dispose()}}
}
