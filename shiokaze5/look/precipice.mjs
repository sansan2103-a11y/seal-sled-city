// Static, vertex-coloured batches in 140 m sections. Everything beyond the
// luminous deck is scenery, without automatic steering or a collision wall.
export function horizon(T,id){
 const torii=id===21,ice=id===22
 const tones=torii?[0xffbd83,0x8b405c,0x51233d,0xfff0b1]:ice?[0x3789b7,0x071335,0x021c41,0xcfffff]:[0x9657c5,0x100d35,0x210b41,0xffdfae]
 return new T.Mesh(new T.SphereGeometry(360,36,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{palette:{value:tones.map(i=>new T.Color(i))},mode:{value:id-21}},
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 ray;uniform vec3 palette[4]; uniform int mode;
  float hash(vec2 p){return fract(sin(dot(p,vec2(14.37,83.18)))*7519.39);}
  void main(){
   vec3 d=normalize(ray);
   float a=atan(d.x,-d.z);
   vec3 col=mix(palette[0],palette[1],smoothstep(-.07,.54,d.y));
   col=mix(col,palette[2],smoothstep(.0,.45,-d.y));
   float cloud=sin(a*13.+d.y*17.)*.017+sin(a*28.-d.y*12.)*.009;
   col+=vec3(.043,.024,.055)*(1.-smoothstep(.0,.03,abs(d.y+.075+cloud)));
   if(mode>0){
    vec2 p=vec2(a,d.y)*142.;
    col+=step(.975,hash(floor(p)))*(1.-smoothstep(.05,.31,length(fract(p)-.5)))*.76;
   }
   if(mode==1){
    float band=d.y-.13-.086*sin(5.*a)-.035*sin(14.*a);
    col+=vec3(.0,.67,.49)*exp(-11.*abs(band))*(.68+.23*sin(200.*a)+.08*sin(455.*a));
   }
   float r=length(d-normalize(vec3(-.075,.083,-1.)));
   col+=palette[3]*.36*exp(-12.*r);
   if(mode==2)col+=palette[3]*.6*(1.-smoothstep(.001,.004,abs(r-.094)));
   col=mix(col,mode==2?vec3(.051,.018,.11):palette[3],1.-smoothstep(.066,.069,r));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 }))
}
export function cliffs(T,lite,c,calm){
 const group=new T.Group(),maple=c.id===21,ice=c.id===22
 const trim=maple?0xff4a20:ice?0x02efff:0xffbb36,side=maple?0x61132d:ice?0x094ea3:0x22134c
 const snow=maple?0xffe4c3:ice?0x9ae6f4:0x9b99e4,shade=maple?0xe5a495:ice?0x559de6:0x544baa
 const light=maple?0xffe683:ice?0xd4ffff:0xfff69b
 const chunks=new Map(),colors=new Map(),rotors=[]
 let seed=943*c.id,active
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const y=d=>c.grade(d),pt=(x,d,h=0)=>[x,y(d)+h,-d]
 function batch(d){
  const i=Math.floor(d/140)
  if(!chunks.has(i))chunks.set(i,{p:[],v:[],d:i*140})
  active=chunks.get(i)
 }
 function tri(a,b,v,col,f=1){
  if(!colors.has(col))colors.set(col,new T.Color(col))
  const {r,g,b:blue}=colors.get(col)
  active.p.push(...a,...b,...v)
  for(let j=0;j<3;j++)active.v.push(r*f,g*f,blue*f)
 }
 function quad(a,b,v,e,col,f=1){tri(a,b,v,col,f);tri(a,v,e,col,f)}
 function beam(x,h,d,w,t,l,col){
  const p=(i,j,k)=>[x+i*w/2,h+j*t/2,-d+k*l/2]
  quad(p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1),col,.88)
  quad(p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1),col)
  quad(p(-1,-1,1),p(1,-1,1),p(1,-1,-1),p(-1,-1,-1),col,.38)
  for(const i of [-1,1])quad(p(i,-1,1),p(i,-1,-1),p(i,1,-1),p(i,1,1),col,i>0?.45:.72)
 }
 function cone(x,h,d,r,s,t,col,n=6,tilt=0){
  const p=(i,k)=>[x+(k?s:r)*Math.cos(i*Math.PI*2/n+.3)+k*tilt,h+k*t,-d+(k?s:r)*Math.sin(i*Math.PI*2/n+.3)]
  for(let i=0;i<n;i++)quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),col,.6+.24*Math.cos(i*6.28/n-2.3)+.09*(i%2))
  if(s)for(let i=0;i<n;i++)tri(p(i,1),p(i+1,1),[x+tilt,h+t,-d],col)
 }
 function ring(x,h,d,r,t,col,n=24){
  const p=(i,j)=>[x+(r+j*t)*Math.cos(i*2*Math.PI/n),h+(r+j*t)*Math.sin(i*2*Math.PI/n),-d]
  for(let i=0;i<n;i++)quad(p(i,0),p(i,1),p(i+1,1),p(i+1,0),col)
 }
 function lantern(x,h,d,s){
  beam(x,h+s*.9,d,.22*s,s*2,.22*s,0x4a2032)
  beam(x,h+2*s,d,.74*s,1.04*s,.74*s,0xffbd33)
  beam(x,h+2.03*s,d+.01*s,.55*s,.77*s,.77*s,0xfff6b3)
  cone(x,h+2.48*s,d,.77*s,.09*s,.4*s,0x441d33,4)
 }
 function gate(x,d,w,finish=false){
  const h=y(d),r=w/2+1.2,top=finish?12:10
  if(maple){
   for(const i of [-1,1]){
    const q=x+i*r
    cone(q,h-1,d,.6,.42,top+2,0xff3c0b,8)
    cone(q,h-1,d,.66,.66,3,0x351629,8)
    cone(q,h+2,d,.68,.68,.24,light,8)
    beam(q+i*1.6,h+top+1.43,d,2.4,.52,1.85,0x32152a)
    lantern(q+i*1.7,h,d,1.5)
   }
   beam(x,h+top-1.32,d,2*r+2.8,.62,.65,0xff3f0a)
   beam(x,h+top+.5,d,2*r+5,1,1.48,0xe7340c)
   beam(x,h+top+1,d,2*r+5.6,.48,1.89,0x32152a)
   beam(x,h+top-.45,d-.53,1.84,2.65,.3,light)
   beam(x,h+top-.45,d-.74,1.54,2.36,.3,0x442238)
   beam(x,h+top-.42,d-1,.2,1.36,.13,light)
  }else{
   for(const i of [-1,1]){
    cone(x+i*r,h-3,d,1.22,.48,top+3,side)
    cone(x+i*r,h+top,d,.75,0,3,trim)
    for(let j=0;j<3;j++)beam(x+i*r,h+top-1-j*.7,d,1.45,.24,1.42,light)
   }
   beam(x,h+top,d,r*2,.7,.85,side)
   beam(x,h+top,d-.46,r*2,.24,.2,trim)
   ring(x,h+top,d-.7,1.5,.36,trim)
  }
  if(finish)for(let i=0;i<16;i++)for(let j=0;j<2;j++)beam(x+(i-7.5)*w/16,h+top-2.5+j*.82,d-1.3,w/16,.82,.22,(i+j)%2?0xfff5d4:0x22152d)
 }
 // Split the overlapping end of each Y into one continuous deck until the
 // two inner edges meet. Never draw an edge across the safe part of a fork.
 function deck(a,b,l,r,m,n){
  const at=(d,u,h=0)=>{const k=(d-a)/(b-a);return pt((1-u)*(l+(m-l)*k)+u*(r+(n-r)*k),d,h)}
  const num=Math.ceil((b-a)/4)
  for(let i=0;i<num;i++){
   const z=a+(b-a)*i/num,end=a+(b-a)*(i+1)/num
   batch(z)
   const stripe=(u,v,color,h)=>quad(at(z,u,h),at(z,v,h),at(end,v,h),at(end,u,h),color)
   quad(at(z,0),at(z,1),at(end,1),at(end,0),snow,1-.025*(i%2))
   for(const f of [0,1]){
    const s=f===0?1:-1
    stripe(f,f+s*.086,shade,.009)
    stripe(f,f+s*.039,trim,.021)
    stripe(f+s*.052,f+s*.065,light,.026)
    quad(at(z,f),at(end,f),at(end,f,-1.35),at(z,f,-1.35),side)
    quad(at(z,f,-.18),at(end,f,-.18),at(end,f,-.36),at(z,f,-.36),trim)
    if(i%5===2){
     const [x,h]=at(z,f)
     beam(x+s*-.12,h+.16,z,.26,.45,.48,side)
     beam(x+s*-.12,h+.49,z,.26,.28,.48,light)
    }
   }
   // Short relief marks stay several metres apart, with no tiled textures.
   if(maple){
    quad(at(z,.09,.011),at(z,.91,.011),at(z+.085,.91,.011),at(z+.085,.09,.011),0xf0c29a)
    for(const v of [.16,.84])if(i%3===2){
     const p=at(z+1,v,.035)
     for(let j=0;j<5;j++){
      const a=j*1.14
      const leaf=(u,w)=>at(z+1+Math.sin(a)*u+Math.cos(a)*w,v+(Math.cos(a)*u-Math.sin(a)*w)*.076,.035)
      tri(p,leaf(.24,-.105),leaf(.47,0),0xe57043)
      tri(p,leaf(.24,.105),leaf(.47,0),0xffac4d)
     }
    }
   }else if(ice){
    if(c.patches.ice.some(([,p,,r])=>Math.abs(z-p)<r)){
     stripe(.09,.91,0x53c7fa,.012)
     for(const v of [.24,.45,.78])stripe(v,v+.017,light,.015)
    }
    const u=i%2?.11:.67
    tri(at(z,u,.014),at(end,u+.16,.014),at(z+1.3,u+.17,.014),0xadeff8)
    tri(at(z+.09,u,.016),at(end,u+.14,.016),at(z+1.3,u+.07,.016),0x7bd8f2)
   }else{
    for(const v of [.115,.885])stripe(v,v+.009,0xe2cd99,.012)
    if(i%3===0)for(const v of [.17,.83]){
     quad(at(z+.73,v,.025),at(z+1.52,v+.035,.025),at(z+2.32,v,.025),at(z+1.52,v-.035,.025),0x6861ac)
    }
   }
   if(i%4===1){
    for(let k of [-1,1])quad(at(z,.5+k*.11,.038),at(z+.4,.5+k*.11,.038),at(z+1.23,.5,.038),at(z+.8,.5,.038),shade)
   }
  }
  quad(at(a,0),at(a,1),at(a,1,-1.35),at(a,0,-1.35),side)
 }
 batch(0);deck(-30,0,-16,16,-16,16)
 for(const {d0:a,d1:b,spans}of c.bridges){
  if(spans.length===1)deck(a,b,...spans[0])
  if(spans.length!==2)continue
  const [[l,r,m,n],[L,R,M,N]]=spans
  const t=(r-L)/(r-L+M-n),q=a+(b-a)*t
  const mid=(n-r)*t+r,lo=l+(m-l)*t,hi=R+(N-R)*t
  if(r>L){
   deck(a,q,l,R,lo,hi);deck(q,b,lo,mid,m,n);deck(q,b,mid,hi,M,N)
  }else if(n>M){
   deck(a,q,l,r,lo,mid);deck(a,q,L,R,mid,hi);deck(q,b,lo,hi,m,N)
  }else for(const span of spans)deck(a,b,...span)
 }
 deck(c.goal,c.goal+50,-10,10,-13,13)
 for(const [i,[d,x,w]]of c.jumps.entries()){
  batch(d)
  const p=(u,z,h=0)=>pt(x+w*u,d+z,.07+h+.48*(z+6)/6)
  quad(p(-1,-6),p(1,-6),p(1,0),p(-1,0),0xff361a)
  quad(p(-1,0),p(1,0),pt(x+w,d),pt(x-w,d),side)
  for(const z of [-5.9,-4.1,-2.3])for(const k of [-1,1])quad(p(0,z+.95,.03),p(k*.8,z,.03),p(k*.8,z+.68,.03),p(0,z+1.63,.03),0xfff9a8)
  const [,end,tx]=c.brink.gaps[i]
  for(let j=0;j<3;j++){
   const z=end+j*2.35
   quad(pt(tx-4,z,.06),pt(tx+4,z,.06),pt(tx+4,z+1,.06),pt(tx-4,z+1,.06),0x00aaff)
  }
  for(const k of [-1,1]){
   beam(tx+k*6.5,y(end)+2,end,.25,5,.25,0x23eaff)
   cone(tx+k*6.5,y(end)+4,end,.9,0,2.2,0x88ffff)
  }
 }
 for(const [a,b,f] of c.brink.winds){
  for(let d=a;d<b;d+=21){
   batch(d)
   for(let i of [-1,1]){
    const seg=c.bridges.find(t=>t.d0<=d&&d<t.d1)
    const [l,r,m,n]=seg.spans[i<0?0:seg.spans.length-1]
    const u=(d-seg.d0)/(seg.d1-seg.d0),x=(i<0?l+u*(m-l):r+u*(n-r))+i*2
    const q=Math.sign(f),e=x-q*2.1,h=y(d)+4.6
    beam(x,y(d)+1.7,d,.17,6.7,.17,trim)
    tri([e,h,-d],[e,h+1.65,-d],[e+q*4.2,h+.825,-d],0xff6841)
    tri([e+q*.4,h+.24,-d+.03],[e+q*.4,h+1.41,-d+.03],[e+q*3.2,h+.825,-d+.03],light)
   }
  }
 }
 // The landscape descends with the course. Repeated silhouettes vary in
 // scale and composition; the open centre stays clear for reading the road.
 for(let d=-12;d<c.goal+245;d+=lite?41:27){
  batch(d)
  for(const k of [-1,1]){
   const x=k*(48+rand()*40),h=y(d)+rand()*39-21,r=6+rand()*12
   if(maple){
    cone(x,h-115,d,r*1.45,r*.72,115,0x59384d,7)
    cone(x,h-3,d,r*.98,r*.72,3.5,0x8d3843,7)
    if(rand()<.34){
     const tiers=2+Math.floor(rand()*4)
     for(let j=0;j<tiers;j++){
      const w=(14-j*1.6),b=h+j*6
      beam(x,b+2.5,d,w*.75,5,w*.74,0x8b1d28)
      for(let z of [-1,0,1])beam(x+z*w*.22,b+2.7,d-w*.38,w*.17,2.2,.32,0xffb146)
      cone(x,b+4,d,w,.39*w,3.2,0x24213c,4)
     }
     cone(x,h+tiers*6,d,.93,0,7,light)
    }else for(let j=0;j<(lite?3:7);j++){
     const xx=x+(rand()-.5)*r,dd=d+(rand()-.5)*r,s=2.8+rand()*4
     cone(xx,h,dd,.52,.21,s,0x5b2230,5)
     const col=[0xff391b,0xff7822,0xffb122,0xb81536][Math.floor(rand()*4)]
     cone(xx,h+s*.53,dd,s*.45,s,s*.64,col,7)
     cone(xx,h+s*1.17,dd,s,.16*s,s*.82,col,7,1.6)
    }
   }else if(ice){
    cone(x,h-115,d,r*1.15,r,104,0x174a8b,7)
    for(let j=0;j<(lite?3:6);j++){
     const u=x+(rand()-.5)*r*1.4,v=d+rand()*r,s=r*(.21+rand()*.32),height=rand()*42+5
     const col=j%2?0x2e83de:0x27ccdc
     cone(u,h-12,v,s*1.3,s,height,col,5,k*s)
     cone(u+k*s,h-12+height,v,s,0,s*2,0x9afaff,5,k*s*.6)
    }
   }else{
    cone(x,h-42,d,1,r,39,0x432562,8,-k*3)
    cone(x-k*3,h-3,d,r,r*.94,2,0xeda447,8)
    cone(x-k*3,h-1,d,r*.94,r*.78,2,0x525ba3,8)
    const s=5+rand()*8
    cone(x,h,d,2.2,.55,s+12,0x211648,7)
    ring(x,h+s+6,d-2,s,.46,0xffc34b)
    ring(x,h+s+6,d-2,s*.72,.18,0x9afcff)
    for(let j=0;j<12;j++){
     const a=j*Math.PI/6
     beam(x+s*Math.sin(a),h+s+6+s*Math.cos(a),d-2,1.4,1.4,1.25,0xfff3a0)
    }
    if(!lite||rand()<.6)rotors.push([x,h+s+6,d-3,s])
   }
  }
  for(let j=0;j<3;j++){
   const x=rand()*81-40,h=y(d)-38-rand()*46,r=5+rand()*9
   cone(x,h-29,d,.6,r,29,side,6)
   cone(x,h,d,r,r*.7,2.8,ice?0x326eaa:maple?0x914856:0x5b3393)
  }
 }
 for(const {d0:a,d1:b,spans,torii}of c.bridges){
  for(const [l,r,m,n]of spans){
   batch(a)
   const x=(l+r+m+n)*.25,d=(a+b)/2
   if(maple&&torii)gate((l+r)/2,a,r-l)
   for(const i of [-1,1]){
    let u=x+i*((r-l+n-m)*.25+1)
    if(maple){lantern(u,y(d)-.3,d,1);continue}
    if(ice){
     for(let j=0;j<3;j++)cone(u+i*(2+j),y(d)-14,d+j*2,2,0,15+rand()*9,0x41ebfb,5,i*2)
    }else{
     cone(u,y(d)-9,d,.25,.64,10,0x643b86)
     cone(u,y(d)+1,d,.64,0,1.7,0xffcc55)
    }
   }
  }
 }
 batch(0);gate(0,43,24)
 batch(c.goal);gate(0,c.goal,21,true)
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 let instances=0
 for(const b of chunks.values()){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(b.v,3))
  g.computeBoundingSphere()
  b.mesh=new T.Mesh(g,mat);group.add(b.mesh);instances+=b.p.length/9
  delete b.p;delete b.v
 }
 const fans=[]
 if(rotors.length){
  const plane=new T.BufferGeometry(),verts=[]
  for(let j=0;j<4;j++){
   const a=j*Math.PI/2,s=Math.sin(a),q=Math.cos(a)
   for(const [u,v] of [[0,0],[.88,-.21],[.8,.1]])verts.push(u*q-v*s,u*s+v*q,0)
  }
  plane.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  const m=new T.MeshBasicMaterial({color:0xffede0,side:T.DoubleSide})
  for(const [x,h,d,r]of rotors){
   const fan=new T.Mesh(plane,m);fan.position.set(x,h,-d);fan.scale.setScalar(r);group.add(fan);fans.push(fan)
  }
 }
 return {group,instances,update(v){
  for(const b of chunks.values())b.mesh.visible=v.d>b.d-340&&v.d<b.d+200
  for(const f of fans){f.visible=-f.position.z>v.d-20&&-f.position.z<v.d+260;if(f.visible)f.rotation.z=(calm?0:v.tick*.006)+f.position.x}
 },dispose(){}}
}
