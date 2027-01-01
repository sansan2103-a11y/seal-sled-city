import * as T from '../vendor/three.module.min.mjs'
// A single faceted jewel, halo and sparkles, shared across all rides.
export function diamondMarker(scene){
 const group=new T.Group(),points=[],colors=[]
 scene.add(group);group.visible=false
 const facet=(a,b,c,hex)=>{
  points.push(...a,...b,...c)
  const color=new T.Color(hex)
  for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b)
 }
 function ring(i,r,y){
  const a=Math.PI*i/4
  return [r*Math.cos(a),y,r*Math.sin(a)]
 }
 for(let i=0;i<8;i++){
  const a=ring(i,1.24,.27),b=ring(i+1,1.24,.27)
  const c=ring(i+.5,.76,.86),e=ring(i+1.5,.76,.86)
  facet(a,b,c,i%2?0x6ff8ff:0xccffff)
  facet(c,b,e,i%2?0x249cff:0x00cffb)
  facet(c,e,[0,.86,0],0xf0ffff)
  facet(a,b,[0,-1.14,0],[0x0757cc,0x169fff,0x013884,0x20d3ff][i%4])
 }
 const gem=new T.BufferGeometry()
 gem.setAttribute('position',new T.Float32BufferAttribute(points,3))
 gem.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const cut=new T.Mesh(gem,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 group.add(cut)
 const halo=new T.Mesh(new T.TorusGeometry(1.56,.06,5,40),new T.MeshBasicMaterial({color:0x127cde}))
 group.add(halo)
 const star=new T.Mesh(new T.OctahedronGeometry(.18),new T.MeshBasicMaterial({color:0xfff5b6}))
 star.position.set(-1.08,1.13,.2);star.scale.y=2.5
 const cross=star.clone();cross.rotation.z=Math.PI/2;cross.scale.setScalar(.8);cross.scale.y=1.8
 group.add(star,cross)
 return {group,hide(){group.visible=false},update(t,r,c,calm){
  group.visible=Boolean(t&&!t.taken&&r.status==='run'&&t.d>=r.d&&t.d-r.d<=150)
  if(!group.visible)return
  const phase=calm?0:r.tick/120
  group.position.set(t.x,c.ground(t.d,t.x)+1.66+.09*Math.sin(phase*3),-t.d)
  group.rotation.y=Math.atan2(r.x-t.x,t.d-r.d+10)
  cut.rotation.y=.18+phase*1.5
 }}
}
