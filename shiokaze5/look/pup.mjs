// Cream pup close-up detail. The base GLB works in a plain glTF viewer.
// Fuzzy outline is optional. Geometry is created once for the portrait, never during a run.
import {rng} from './surface.mjs'
function wisps(T,obj,count,rand,mat){
 const src=obj.geometry,index=src.index,attrs=src.attributes
 const out=new T.BufferGeometry()
 const coords=new Float32Array(count*9),normals=new Float32Array(count*9),colors=new Float32Array(count*9)
 const P=new T.Vector3(),N=P.clone(),C=P.clone(),D=P.clone(),A=P.clone(),tmp=P.clone()
 function interpolate(v,a,i,u,b){
  v.fromBufferAttribute(a,index.getX(i)).multiplyScalar(1-u-b)
  v.addScaledVector(tmp.fromBufferAttribute(a,index.getX(i+1)),u)
  v.addScaledVector(tmp.fromBufferAttribute(a,index.getX(i+2)),b)
 }
 for(let k=0;k<count;k++){
  const i=Math.floor(rand()*index.count/3)*3
  let a=rand(),b=rand();if(a+b>1){a=1-a;b=1-b}
  interpolate(P,attrs.position,i,a,b);interpolate(N,attrs.normal,i,a,b);N.normalize()
  interpolate(C,attrs.color,i,a,b)
  const face=obj.name==='Cheeks',snout=face&&P.z<-.52
  const root=.002,fluff=(snout?.006:face?.017:.021)*(.4+rand())
  D.set(P.x*.72+.31*(rand()-.5),-.44+.33*rand(),.83+.52*rand())
  D.addScaledVector(N,-N.dot(D)).normalize()
  A.crossVectors(N,D).normalize().multiplyScalar(.0013+rand()*.0014)
  P.addScaledVector(N,-root)
  for(let j=0;j<3;j++){
   const t=9*k+3*j
   if(j===2)tmp.copy(P).addScaledVector(N,root+fluff).addScaledVector(D,fluff*1.15)
   else tmp.copy(P).addScaledVector(A,j===0?1:-1)
   tmp.toArray(coords,t);N.toArray(normals,t)
   tmp.copy(C).multiplyScalar(j===2?1.07:.77+rand()*.16).toArray(colors,t)
  }
 }
 for(const [key,v] of Object.entries({position:coords,normal:normals,color:colors}))out.setAttribute(key,new T.BufferAttribute(v,3))
 const o=new T.Mesh(out,mat);o.name='Down';obj.add(o);return o
}
export function pup(T,seal,{portrait=false,lite=false}={}){
 const get=n=>seal.getObjectByName(n),eyes=[get('EyeL'),get('EyeR')]
 if(!eyes[0]||!eyes[1]||!get('Cheeks'))throw Error('Cream pup GLB missing')
 const mats=new Set(),rand=rng(76)
 const satin=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,
 vertexShader:`varying vec3 N,V,C,Q;
 void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  V=-p.xyz;N=normalMatrix*normal;C=color.rgb;Q=position;
  gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`varying vec3 N,V,C,Q;
 void main(){
  vec3 n=normalize(N);vec3 v=normalize(V);
  float l=dot(n,normalize(vec3(-.47,.72,.58)));
  float rim=pow(1.-abs(dot(n,v)),3.);
  vec3 light=mix(vec3(.52,.55,.62),vec3(1.07,1.04,1.),smoothstep(-.85,.94,l));
  vec3 col=C*light+rim*vec3(.225,.213,.188);
  float grain=fract(sin(dot(floor(Q*vec3(424.,285.,361.)),vec3(.73,4.63,.225)))*73.42);
  col*=1.+(grain-.5)*.072*(1.-smoothstep(1.45,4.,length(V)));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`})
 const fibers=[]
 for(const [name,count] of Object.entries({Cheeks:36000,Body:23000,FlipperL:3400,FlipperR:3400,TailL:2000,TailR:2000})){
   const m=get(name)
   mats.add(m.material);m.material=satin
   if(portrait&&!lite)fibers.push(wisps(T,m,count,rand,satin))
 }
 for(const m of mats)m.dispose()
 function pose(time,{blink=true}={}){
  const t=time%4.83,close=blink?Math.exp(-(((t-2.42)/.061)**2)):0
  for(const e of eyes)e.scale.y=1-.93*close
 }
 function dress(on){
  for(const k of ['Collar','Scarf0','Scarf1','Goggles'])get(k).visible=on
 }
 function detail(on){for(const o of fibers)o.visible=on}
 return {pose,dress,detail}
}
