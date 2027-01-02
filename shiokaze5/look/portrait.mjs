// Optional separate scene for the home/360° view. Share the application's renderer.
import {pup} from './pup.mjs'
import {disposeModel} from '../core/visuals.mjs?v=23'
export function portrait(T,seal,{lite=false,aspect=1}={}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,aspect,.04,55)
 const face=pup(T,seal,{portrait:true,lite})
 const hemi=new T.HemisphereLight(0xfffaf6,0xd7e5ff,1.95)
 const sun=new T.DirectionalLight(0xfff2dc,2.05),rim=new T.DirectionalLight(0xbfe7ff,1.33)
 sun.position.set(4,4,-5);rim.position.set(-5,3,2)
 scene.add(sun,rim,hemi,seal)
 scene.background=new T.Color(0x8ed0ed)
 const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  depthWrite:false,depthTest:false,vertexShader:`varying vec2 xy;void main(){xy=position.xy;gl_Position=vec4(position.xy,.99,1.);}`,
  fragmentShader:`varying vec2 xy;
  void main(){
   vec3 a=mix(vec3(.82,.94,1.),vec3(.102,.5,.87),smoothstep(-.25,1.25,xy.y));
   a+=.08*(1.-length(xy-vec2(-.5,.32)));
   gl_FragColor=vec4(a,1.);
   #include <colorspace_fragment>
  }`}))
 bg.renderOrder=-100;bg.frustumCulled=false;scene.add(bg)
 const pad=new T.Mesh(new T.PlaneGeometry(32,32),new T.ShaderMaterial({
 vertexShader:`varying vec2 xy; void main(){xy=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 xy;
 void main(){
   vec2 s=(xy-vec2(0.,.075))*vec2(1.62,1.1);
   float k=exp(-dot(s,s)*1.48)*.66+exp(-dot(s,s)*.65)*.29;
   vec3 base=mix(vec3(.84,.94,.99),vec3(.12,.26,.44),k);
   gl_FragColor=vec4(base,1.);
   #include <colorspace_fragment>
 }`}))
 pad.rotation.x=-Math.PI*.5;pad.position.y=.251;scene.add(pad)
 const node=n=>seal.getObjectByName(n),head=node('Head'),goggles=node('Goggles')
 function update(t,{outfit=false,angle=-.42,blink=true,rest=!outfit}={}){
  face.dress(outfit);face.pose(t,{blink})
  const h=rest?.765:.999,f=rest?-.397:-.249
  for(const o of [head,goggles]){
   o.position.set(0,h+.009*Math.sin(t*2.4),f)
   o.rotation.set(.055+.026*Math.sin(t*1.62),.055*Math.cos(t*1.67),-.038+.034*Math.sin(t*1.32))
  }
  const body=node('Body')
  body.scale.set(1,rest?.842:.996,rest?1.115:1)
  body.position.y=(rest?.046:0)+.005*Math.sin(t*2.4)
  for(const side of [-1,1]){
   const name=side===1?'R':'L',arm=node('Flipper'+name),tail=node('Tail'+name)
   arm.position.y=rest?.593:.696
   arm.rotation.z=side*(rest?.062:.008+.009*Math.sin(3*t))
   tail.position.y=rest?-.05:0
  }
  const span=(2.35+.22*Math.abs(Math.sin(angle))+.26*T.MathUtils.smoothstep(Math.abs(Math.sin(angle)),.66,.98))/Math.min(camera.aspect,1),r=span/(2*Math.tan(camera.fov*Math.PI/360))
  const y=rest?.877:.99
  const pan=(outfit?.264:.036)*T.MathUtils.smoothstep(Math.abs(Math.sin(angle)),.4,.91)
  camera.position.set(Math.sin(angle)*r,y+.178*r,pan-Math.cos(angle)*r)
  camera.lookAt(0,y,pan)
 }
 function resize(ratio){camera.aspect=ratio;camera.updateProjectionMatrix()}
 return {scene,camera,update,resize,dispose(){disposeModel(scene)}}
}
