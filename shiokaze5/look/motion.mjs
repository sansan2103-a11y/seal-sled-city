import {ground} from '../core/map.mjs'
import {rng} from './surface.mjs'
// The mechanical thrust curve flattens near Lv.50. Give later upgrades a
// perceptible change as well, including a step at each new engine unlock.
export function boostPower(level){
 const lv=Math.max(1,Math.min(100,Math.floor(Number(level)||1)))
 const ratio=(lv-1)/99
 return .54*ratio+.22*Math.sqrt(ratio)+.24*Math.floor((lv-1)/5)/19
}
// Read the simulation clock, so slow frames, replays and pause don't desync.
// One short ignition surge, a steady jet and a taper during the last 100ms.
export function surge(v){
 if(!(v.burn>0)||(v.status&&v.status!=='run'))return 0
 const ticks=Math.min(90,v.burn+(1-(v.alpha??1)))
 return (v.boostFX||0)*Math.min(1,ticks/12)*(1+.42*Math.max(0,(ticks-69)/21)**2)
}
export function zoomTarget(v,pull,reduced){
 if(reduced)return 0
 const kick=v.burn>0&&(!v.status||v.status==='run')?5+3.25*surge(v):0
 return Math.min(8,Math.max(0,(v.v-13)*.39))+kick-pull*3
}
// All effects are cosmetic. No simulation step, second clock, or player transform adjustment.
export function effects(T,lite,reduced,groundAt=ground){
 const ground=groundAt
 const group=new T.Group(),rand=rng(7819),max=lite?105:238
 const attr=(n,s)=>new T.BufferAttribute(new Float32Array(n*s),s).setUsage(T.DynamicDrawUsage)
 const geo=new T.BufferGeometry(),pos=attr(max,3),data=attr(max,3)
 geo.setAttribute('position',pos);geo.setAttribute('puff',data)
 const pp=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{jetCol:{value:new T.Color(0xff730d)}},vertexShader:`
  attribute vec3 puff;
  varying vec2 fx;
  void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
   gl_PointSize=clamp(780.*puff.x/max(1.,-p.z),1.,84.);fx=puff.yz;
  }`,fragmentShader:`
  uniform vec3 jetCol;
  varying vec2 fx;
  void main(){
   vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);
   if(d>=1.)discard;
   vec3 c=mix(vec3(.87,.96,1.),jetCol,step(1.5,fx.y));
   if(fx.y>2.5)c=vec3(1.,.9,.46);
   gl_FragColor=vec4(c,fx.x*(1.-smoothstep(.04,1.,d)));
   #include <colorspace_fragment>
  }`})
 const points=new T.Points(geo,pp);points.frustumCulled=false;points.renderOrder=5;group.add(points)
 const pool=Array.from({length:max},()=>({life:0}))
 let index=0,carry=0,burst=0,gold=0,jet=0,flash=0,spawn=0
 const jets=[],defaultFlame=[0xff6724,0xffd440,0xfffcdb]
 let lastFlameKey=''
 for(let j=0;j<4;j++){
   const flame=new T.Group()
   for(let i=0;i<3;i++){
     const shape=new T.ConeGeometry([.186,.132,.077][i],[2.9,2.2,1.36][i],10)
     shape.rotateX(Math.PI/2);shape.translate(0,0,[1.45,1.1,.68][i])
     const mat=new T.MeshBasicMaterial({color:[0xff6724,0xffd440,0xfffcdb][i],transparent:true,opacity:[.37,.84,.99][i],depthWrite:false})
     const mesh=new T.Mesh(shape,mat);mesh.renderOrder=2+i;flame.add(mesh)
   }
   jets.push(flame);group.add(flame)
 }
 const tip=new T.Vector3()
 function send(x,y,z,vx,vy,vz,life,size,kind){
   const p=pool[index++%max]
   p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.start=p.life=life;p.size=size;p.kind=kind
 }
 // Trail is a continuous ribbon. Break it on take-off, bend to terrain and fade at the tail.
 const L=56,trail=new T.BufferGeometry(),verts=attr(L*2,3),params=attr(L*2,3),idx=[]
 for(let i=0;i<L-1;i++){const j=i*2;idx.push(j,j+1,j+2,j+1,j+3,j+2)}
 trail.setIndex(idx);trail.setAttribute('position',verts);trail.setAttribute('spec',params)
 const streak=new T.Mesh(trail,new T.ShaderMaterial({transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,
  polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  vertexShader:`attribute vec3 spec;varying vec3 track;
  void main(){track=spec;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 track;
  void main(){
   float u=abs(track.x);
   float rut=1.-smoothstep(.026,.12,abs(u-.45));
   float lip=1.-smoothstep(.04,.27,abs(u-.69));
   float cover=1.-smoothstep(.43,.86,u);
   vec3 blue=mix(vec3(.12,.35,.64),vec3(.68,.95,1.),track.z);
   float a=(cover*.23+rut*.43+lip*.42)*track.y;
   gl_FragColor=vec4(mix(blue,vec3(1.),lip),a);
   #include <colorspace_fragment>
  }`}))
 streak.frustumCulled=false;streak.renderOrder=1;group.add(streak)
 const memory=Array.from({length:L},()=>({x:0,d:0,ice:0}))
 let used=0,head=L-1,stopAge=0
 function track(v,dt,moving){
  if(v.air){stopAge+=dt*4}else if(!moving)stopAge+=dt
  else{
   const last=memory[head]
   if(stopAge>0){used=0;stopAge=0}
   if(!used||Math.hypot(v.d-last.d,v.x-last.x)>.39){
    head=(head+1)%L
    const m=memory[head];m.x=v.x;m.d=v.d;m.ice=v.surface==='ice'?1:0
    used=Math.min(L,used+1)
   }
  }
  const opacity=Math.max(0,1-stopAge*1.8)
  streak.visible=used>=2&&opacity>0
  if(!streak.visible)return
  for(let j=0;j<used;j++){
    const p=memory[(head+L-j)%L],q=memory[(head+L-(j?j-1:1))%L]
    const yaw=Math.atan2((p.x-q.x)*(j?-1:1),Math.abs(p.d-q.d)+.001)
    for(let k=0;k<2;k++){
      const t=k*2-1,x=p.x+t*1.45*Math.cos(yaw),d=p.d-t*1.45*Math.sin(yaw)
      verts.setXYZ(2*j+k,x,ground(d,x)+.041,-d)
      params.setXYZ(2*j+k,t,Math.pow(1-j/used,1.3)*opacity,p.ice)
    }
  }
  verts.needsUpdate=params.needsUpdate=true;trail.setDrawRange(0,(used-1)*6)
 }
 // Screen-edge glints leave the centre and the upper HUD clear.
 const wind=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{phase:{value:0},force:{value:0},push:{value:0}},depthTest:false,depthWrite:false,transparent:true,
  vertexShader:`varying vec2 U;void main(){U=position.xy;gl_Position=vec4(U,0.,1.);}`,
  fragmentShader:`varying vec2 U;uniform float phase,force,push;
  void main(){
   float side=smoothstep(.54,.97,abs(U.x))*(1.-smoothstep(.56,.90,abs(U.y)));
   vec2 p=U-vec2(0.,.18);
   float a=atan(p.y,p.x)*10.;
   float h=fract(sin(floor(a)*45.32)*512.);
   float k=fract(length(p)*.96-phase*(.74+h*.7)+h*7.);
   float line=1.-smoothstep(.0,.029+.022*push,abs(fract(a)-.5));
   gl_FragColor=vec4(.95,1.,1.,force*side*line*smoothstep(.55-.2*push,.98,k)*.78);
  }`}))
 wind.frustumCulled=false;wind.renderOrder=20;group.add(wind)
 function signal(k){
   if(k==='land'||k==='launch'||k==='bump')burst=lite?12:30
   if(k==='bell'||k==='fish'||k==='goal'){gold=lite?12:24;flash=1}
 }
 function reset(){
   for(const p of pool)p.life=0
   carry=burst=gold=jet=flash=used=stopAge=spawn=0
   wind.material.uniforms.phase.value=0
 }
 function update(v,dt,camera,rider,idle){
  const running=!idle&&(!v.status||v.status==='run'),speed=running?v.v:0,ice=v.surface==='ice',deep=v.surface==='deep'
  track(v,dt,running&&speed>1)
  const u=wind.material.uniforms
  flash=Math.max(0,flash-2.4*dt)
  const power=running?surge(v):0
  const push=reduced?0:power
  u.push.value=push
  u.phase.value+=dt*(.42+speed*.046+1.34*push)
  u.force.value=reduced?0:Math.min(1,Math.max(0,(speed-19)/23)+(running&&v.burn>0?.49+.18*push:0)+flash*.3)
  wind.visible=u.force.value>.03
  const mult=(lite?.56:1)*(reduced?.32:1)
  if(!v.air&&speed>2){
    carry+=dt*(speed*(deep?6:ice?2.55:4.3)+Math.abs(v.dx)*3)*mult
  }
  let amount=Math.floor(carry);carry-=amount;amount+=reduced?0:burst;burst=0
  for(let i=0;i<amount;i++){
    const sign=rand()<.5?1:-1,chunk=rand()<.43,scale=deep?1.42:ice?.7:1
    send(v.x+sign*.63,v.y+.14,-v.d+.73,sign*(1+rand()*4)*scale+v.dx*.23,.6+rand()*3.1*scale,rand()*3,
      .24+rand()*.32,(chunk?.04+rand()*.099:.26+rand()*.46)*scale,chunk?1:0)
  }
  for(let i=0;i<(reduced?0:gold);i++)send(v.x+rand()-.5,v.y+1,-v.d,(rand()-.5)*9,rand()*6,(rand()-.3)*4,.32+rand()*.34,rand()*.16+.09,3)
  gold=0
  for(const jet of jets)jet.visible=false
  if(running&&v.burn>0&&rider){
    const pal=rider.flameColors||defaultFlame
    const fkey=pal.join(',')
    if(fkey!==lastFlameKey){
      lastFlameKey=fkey
      for(const fl of jets)for(let i=0;i<3;i++)fl.children[i].material.color.setHex(pal[i])
      pp.uniforms.jetCol.value.setHex(pal[1])
    }
    rider.node.updateMatrixWorld(true)
    for(let k=0;k<rider.nozzles.length;k++){
     const emitter=rider.nozzles[k],flame=jets[k]
     if(!flame)break
     flame.visible=true
     emitter.getWorldPosition(flame.position)
     rider.node.getWorldQuaternion(flame.quaternion)
     const width=1+power*(reduced?.15:.31)
     const flicker=reduced?1:1+.065*Math.sin(v.tick*.42+k*2)
     const length=Math.min(1,v.burn/10)*(1+power*(reduced?.23:.56))*flicker
     flame.scale.set(width,width,length)
    }
    // Cap total output on quad engines. Reuse the same fixed-size pool.
    const streams=Math.max(2,rider.nozzles.length)
    jet+=dt*(lite?85:160)*(1+.39*push)*(2/streams)*(reduced?.43:1)

    while(jet>=1){
     jet--
     for(const emitter of rider.nozzles){
      emitter.getWorldPosition(tip)
      const f=rand()
      send(tip.x+.09*(rand()-.5),tip.y,tip.z+.1,-.24*v.dx,rand()*.65,6+5*rand()+6*push,.09+rand()*.08,(.08+f*.16)*(1+.28*push),f<.54?2:3)
     }
    }
  }
  if(!reduced){
   spawn+=dt*(lite?7:19)
   while(spawn>=1){spawn--;send(v.x+(rand()-.5)*27,v.y+rand()*13+1,-v.d-rand()*28,.46,-1.12,.3,3.4,.05+rand()*.068,1)}
  }
  let n=0
  for(const p of pool){
   if(p.life<=0)continue
   p.life-=dt;if(p.life<=0)continue
   const f=p.life/p.start
   p.x+=dt*p.vx;p.y+=dt*p.vy;p.z+=dt*p.vz
   if(p.start<1&&p.kind!==2)p.vy-=dt*9
   pos.setXYZ(n,p.x,p.y,p.z)
   data.setXYZ(n,p.size*(p.kind===0?2-f:1),Math.min(1,f*1.65)*(p.kind===0?.68:1),p.kind)
   n++
  }
  pos.needsUpdate=data.needsUpdate=true;geo.setDrawRange(0,n)
 }
 return {group,update,reset,signal,dispose(){}}
}
