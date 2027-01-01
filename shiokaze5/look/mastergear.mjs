// Lv.51〜100 • 独立した30機種。色はシリーズで共通。座標はメートル、進行方向は−Z。
export const MASTER_TIERS = Object.freeze([
  // Tier 11 (Lv.51+)
  {
    tier: 11, name: 'クロックワーク',
    primary: 0xd49b38, accent: 0x5c3a21, glow: 0xffd15c, metal: .55, rough: .32,
    flame: [0xd48018, 0xffd15c, 0xfff8d6],
    css: 'linear-gradient(135deg,#fff3cc,#d49b38)', badge: '⚙11', motif: 'gear'
  },
  // Tier 12 (Lv.56+)
  {
    tier: 12, name: 'クリスタルプリズム',
    primary: 0x7ce6ff, accent: 0x3b66d4, glow: 0x56f5ee, metal: .42, rough: .18,
    flame: [0x2b6bff, 0x56f5ee, 0xe8ffff],
    css: 'linear-gradient(135deg,#e0fcff,#53b8f5)', badge: '💎12', motif: 'crystal'
  },
  // Tier 13 (Lv.61+)
  {
    tier: 13, name: '紅蓮シノビ',
    primary: 0x261a24, accent: 0xd92e2e, glow: 0xffa630, metal: .48, rough: .34,
    flame: [0xb80f24, 0xff4526, 0xffe4b8],
    css: 'linear-gradient(135deg,#ff9a8b,#8a1c28)', badge: '⚔13', motif: 'ninja'
  },
  // Tier 14 (Lv.66+)
  {
    tier: 14, name: '深海アビス',
    primary: 0x123e68, accent: 0x1ac4cf, glow: 0x4df5f0, metal: .38, rough: .26,
    flame: [0x0062d6, 0x2df5f0, 0xe6ffff],
    css: 'linear-gradient(135deg,#7ef7f2,#104272)', badge: '🌊14', motif: 'abyss'
  },
  // Tier 15 (Lv.71+)
  {
    tier: 15, name: '天空セラフィム',
    primary: 0xfff4de, accent: 0xffc83d, glow: 0xffe96e, metal: .45, rough: .24,
    flame: [0xf59f00, 0xffe96e, 0xffffff],
    css: 'linear-gradient(135deg,#fffbe6,#f5b935)', badge: '🪽15', motif: 'wings'
  },
  // Tier 16 (Lv.76+)
  {
    tier: 16, name: '桜吹雪・雅',
    primary: 0xffb3cd, accent: 0xd9487b, glow: 0xffd6e6, metal: .32, rough: .28,
    flame: [0xd9387b, 0xff8fbd, 0xfff0f7],
    css: 'linear-gradient(135deg,#ffe6f0,#f26d9b)', badge: '🌸16', motif: 'sakura'
  },
  // Tier 17 (Lv.81+)
  {
    tier: 17, name: 'オーロラノヴァ',
    primary: 0x26c4a0, accent: 0x7a4be8, glow: 0x6dffde, metal: .52, rough: .22,
    flame: [0x7a3ee8, 0x4dffda, 0xf0fffc],
    css: 'linear-gradient(135deg,#6dffde,#7a4be8)', badge: '✨17', motif: 'halo'
  },
  // Tier 18 (Lv.86+)
  {
    tier: 18, name: 'メテオブレイズ',
    primary: 0x29202a, accent: 0xff5722, glow: 0xffb830, metal: .58, rough: .3,
    flame: [0xc92a1d, 0xff8811, 0xfff4c2],
    css: 'linear-gradient(135deg,#ffb830,#c62828)', badge: '☄18', motif: 'delta'
  },
  // Tier 19 (Lv.91+)
  {
    tier: 19, name: 'ギャラクシー',
    primary: 0x22265c, accent: 0x9b66f5, glow: 0xffe066, metal: .56, rough: .22,
    flame: [0x6438e0, 0xd47eff, 0xfff5b8],
    css: 'linear-gradient(135deg,#9b66f5,#1c2159)', badge: '🌌19', motif: 'orbit'
  },
  // Tier 20 (Lv.96〜100)
  {
    tier: 20, name: 'ロイヤルエンペラー',
    primary: 0xfffaf0, accent: 0xffc82e, glow: 0x66f8ff, metal: .65, rough: .18,
    flame: [0x3ee8ff, 0xffd43b, 0xffffff],
    css: 'linear-gradient(135deg,#fff9db,#ffd43b,#56f0e8)', badge: '👑20', motif: 'crown'
  }
])

export function masterSpec(tier) {
  const t = Math.floor(Number(tier) || 1)
  return t >= 11 && t <= 20 ? MASTER_TIERS[t - 11] : null
}

export const baseModelTier=(_cat,tier)=>Math.max(1,Math.min(20,Math.floor(Number(tier)||1)))
const π=Math.PI, τ=π*2, {sin,cos}=Math, sides=[-1,1]
const brass=0xffbf42, sun=0xffefae, ice=0xe2f9ff, white=0xfffaf0, ink=0x162046, black=0x171327, ash=0x44556e,
 ruby=0xef2448, sea=0x25dae2, cobalt=0x2351b8, pink=0xff65a8, violet=0x9255fa, flame=0xff6e1d

// One indexed mesh for each rigid part, one material for all parts of a model.
// No global cache. The caller can free each assembly independently.
function bench(T,tier){
 const spec=masterSpec(tier)??{primary:white,accent:ink,glow:sun}
 const P=spec.primary,A=spec.accent,L=spec.glow
 const m=new T.MeshStandardMaterial({vertexColors:true,metalness:.17,roughness:.32})
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,11,7),gem=new T.OctahedronGeometry(.5)
 const tubes=new Map(),hues=new Map(),rings=new Map()
 const o=new T.Object3D(),n=new T.Matrix3(),point=new T.Vector3(),up=new T.Vector3(0,1,0)
 const pos=[],norm=[],clr=[],idx=[]
 function put(g,color,x,y,z,w=1,h=1,d=1,rz=0,rx=0,ry=0,q=null){
  o.position.set(x,y,z);o.scale.set(w,h,d)
  if(q)o.quaternion.copy(q)
  else o.rotation.set(rx,ry,rz,'YXZ')
  o.updateMatrix();n.getNormalMatrix(o.matrix)
  if(!hues.has(color))hues.set(color,new T.Color(color).multiplyScalar(color===L?1.4:1))
  const c=hues.get(color),a=g.attributes,start=pos.length/3
  for(let j=0;j<a.position.count;j++){
   point.fromBufferAttribute(a.position,j).applyMatrix4(o.matrix);pos.push(point.x,point.y,point.z)
   point.fromBufferAttribute(a.normal,j).applyMatrix3(n).normalize();norm.push(point.x,point.y,point.z)
   clr.push(c.r,c.g,c.b)
  }
  for(let j=0;j<(g.index?.count??a.position.count);j++)idx.push(start+(g.index?g.index.getX(j):j))
 }
 const box=(...a)=>put(cube,...a),orb=(...a)=>put(sphere,...a),cut=(...a)=>put(gem,...a)
 function rod(c,x,y,z,w,h,d=w,rz=0,rx=0,ry=0,taper=1,steps=14){
  const key=steps+'-'+taper
  if(!tubes.has(key))tubes.set(key,new T.CylinderGeometry(.5*taper,.5,1,steps))
  put(tubes.get(key),c,x,y,z,w,h,d,rz,rx,ry)
 }
 function ring(c,x,y,z,r,t,rx=0,ry=0,segments=20){
  const k=t/r+'-'+segments
  if(!rings.has(k))rings.set(k,new T.TorusGeometry(1,t/r,6,segments))
  put(rings.get(k),c,x,y,z,r,r,r,0,rx,ry)
 }
 function beam(c,x,y,z,X,Y,Z,w,d=w){
  const v=new T.Vector3(X-x,Y-y,Z-z),len=v.length()
  put(cube,c,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,w,len,d,0,0,0,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 // Bevelled, hand-drawn plan or side profile. All coordinates are absolute.
 function plate(c,path,height,thickness,axis='xz'){
  const shape=new T.Shape(path.map(([x,y])=>new T.Vector2(x,y)))
  const g=new T.ExtrudeGeometry(shape,{depth:thickness*.7,bevelSegments:1,bevelSize:Math.min(.015,thickness*.12),bevelThickness:thickness*.15})
  if(axis==='xz')put(g,c,0,height+thickness*.35,0,1,1,1,0,π/2)
  else if(axis==='xy')put(g,c,0,0,height-thickness*.35)
  else put(g,c,height+thickness*.35,0,0,1,1,1,0,0,-π/2)
  g.dispose()
 }
 function cog(c,x,y,z,r,N=12){
  ring(c,x,y,z,r*.78,r*.14,0,0,N*2)
  for(let i=0;i<N;i++){
   const a=i*τ/N
   box(c,x-sin(a)*r*.94,y+cos(a)*r*.94,z,r*2.8/N,r*.28,r*.26,a)
   if(i%3===0)beam(c,x,y,z,x-sin(a)*r*.76,y+cos(a)*r*.76,z,r*.14,r*.13)
  }
  rod(brass,x,y,z,r*.52,.13,r*.52,0,π/2)
 }
 function blossom(x,y,z,r,c=P){
  for(let i=0;i<5;i++){
   const a=i*τ/5
   orb(c,x-sin(a)*r*.55,y+cos(a)*r*.55,z,r*.75,r*1.05,r*.38,a)
  }
  orb(brass,x,y,z+.12*r,.62*r,.62*r,.42*r)
 }
 function finish(name){
  const geo=new T.BufferGeometry()
  for(const [k,v] of [['position',pos],['normal',norm],['color',clr]])geo.setAttribute(k,new T.Float32BufferAttribute(v,3))
  geo.setIndex(idx);geo.computeBoundingSphere();geo.computeBoundingBox()
  const mesh=new T.Mesh(geo,m);mesh.name=name
  pos.length=norm.length=clr.length=idx.length=0
  return mesh
 }
 function free(){for(const g of [cube,gem,sphere,...tubes.values(),...rings.values()])g.dispose()}
 return {P,A,L,box,orb,rod,ring,beam,cut,plate,cog,blossom,finish,free}
}

export function buildSled(T,tier){
 const root=new T.Group(),k=bench(T,tier),{P,A,L,box,orb,rod,ring,beam,cut,plate,cog,blossom,finish}=k
 root.name='Sled'+tier
 const clips=[]
 function skates(x,c,front=1.04,back=1.03){
  for(const s of sides){
   box(c,s*x,.068,(back-front)/2,.12,.095,front+back)
   beam(c,s*x,.068,-front,s*x,.264,-front-.176,.118,.108)
   for(const z of [-.52,.6])box(c,s*x,.165,z,.098,.16,.116)
  }
 }
 if(tier===6){ // Racing bobsled, twin carbon skids and an open cockpit
  skates(.48,ink,1.19,1.008)
  const shell=[[0,-1.332],[.51,-1.14],[.722,-.538],[.753,.817],[.495,1.127],[-.495,1.127],[-.753,.817],[-.722,-.538],[-.51,-1.14]]
  plate(ink,shell,.165,.142);plate(ruby,shell,.254,.104)
  orb(ruby,0,.31,-.816,1.333,.434,1.011)
  orb(ink,0,.474,-.789,1.046,.241,.596)
  for(const s of sides){
   const panel=[[-1.09,.322],[-.714,.551],[.513,.429],[.984,.658],[.861,.216],[-.58,.139]]
   plate(ruby,panel,.694*s,.092,'zy')
   beam(white,.745*s,.334,-.825,.745*s,.31,.862,.048)
   beam(ash,.483*s,.274,.881,.445*s,.601,.914,.09)
   for(let j=0;j<3;j++)box(black,.746*s,.373,-.302+j*.131,.028,.129,.061,0,.335)
  }
  box(ruby,0,.631,.932,1.594,.082,.231);box(ice,0,.62,1.053,1.311,.054,.018)
 }else if(tier===7){ // Roadster, fenders, spare and six-slot grille
  const yellow=0xffac22
  box(black,0,.216,0,1.266,.147,1.925)
  box(yellow,0,.312,-.02,1.308,.198,1.992)
  box(yellow,0,.406,-.934,1.145,.318,.539)
  box(ink,0,.387,-1.221,.54,.239,.039)
  for(let j=-3;j<=3;j++)box(white,j*.071,.387,-1.248,.023,.236,.021)
  for(const s of sides){
   rod(white,.432*s,.481,-1.228,.233,.098,.233,0,π/2)
   rod(sun,.432*s,.481,-1.286,.169,.03,.169,0,π/2)
   for(const z of [-.691,.699]){
    rod(black,.728*s,.242,z,.481,.202,.481,π/2)
    rod(brass,.832*s,.242,z,.283,.042,.283,π/2)
    orb(yellow,.706*s,.454,z,.308,.194,.659)
   }
   box(yellow,.621*s,.422,0,.099,.168,1.758)
   box(white,.667*s,.406,0,.04,.048,.83)
   rod(ruby,s*.478,.354,1.013,.156,.079,.156,0,π/2)
  }
  box(white,0,.214,1.061,1.464,.091,.101)
  ring(black,0,.482,1.049,.185,.073);rod(ash,0,.482,1.056,.241,.118,.241,0,π/2)
 }else if(tier===8){ // Deep-keeled sloop
  const hull=[[0,-1.45],[.513,-.955],[.752,-.35],[.709,.68],[.485,1.099],[-.485,1.099],[-.709,.68],[-.752,-.35],[-.513,-.955]]
  plate(ink,hull.map(p=>p.map(v=>v*.817)),.105,.15)
  plate(0x08ab9e,hull,.22,.223);plate(sun,hull,.331,.038)
  for(let i=0;i<hull.length;i++){
   const [x,z]=hull[i],[u,v]=hull[(i+1)%hull.length]
   beam(white,x,.382,z,u,.382,v,.045)
  }
  rod(0x86452d,.653,1.08,-.452,.073,1.61)
  for(let j=0;j<6;j++){
   const y=.752+j*.158,w=.526-.071*j
   box(j%2?white:brass,.675+w*.5,y,-.452,w,.158,.042)
  }
  plate(ruby,[[.658,1.65],[1.091,1.802],[.658,1.884]],-.447,.028,'xy')
  ring(white,0,.404,1.121,.192,.065)
  for(const s of sides)for(const t of sides)orb(ruby,s*.134,.404+.134*t,1.121,.161,.153,.137)
 }else if(tier===9){ // Biplane and live airscrew
  const red=0xe53c27
  for(const s of sides){
   orb(black,.58*s,.17,-.547,.133,.321,.321)
   beam(brass,.408*s,.262,.691,.386*s,.05,.954,.083)
   beam(brass,1.014*s,.293,-.368,1.018*s,.785,-.372,.051)
   beam(brass,1.014*s,.293,-.128,1.018*s,.785,-.128,.051)
   for(const y of [.273,.782]){
    box(red,s*.817,y,-.239,.793,.079,.491)
    box(white,s*1.035,y,-.239,.081,.088,.497)
   }
  }
  orb(red,0,.31,0,1.225,.37,2.355)
  box(red,0,.271,.897,1.293,.072,.381)
  plate(red,[[.55,.318],[1.152,.326],[1.121,.799],[.822,.674]],0,.078,'zy')
  rod(black,0,.367,-1.173,.346,.209,.346,0,π/2)
  root.add(finish('Biplane'))
  orb(ash,0,0,0,.719,.089,.056);orb(brass,0,0,0,.184,.181,.164)
  const prop=finish('Airscrew');prop.position.set(0,.371,-1.267);root.add(prop);clips.push(t=>prop.rotation.z=13*t)
 }else if(tier===10){ // Violet dirigible with twin gondolas
  skates(.407,brass)
  rod(0x623aa2,0,.25,0,1.438,.213,2.262,0,0,0,1,12)
  for(const s of sides){
   orb(0x623aa2,s*.797,.593,-.132,.498,.49,2.159)
   for(const j of [-1,0,1])ring(brass,s*.797,.593,-.132+j*.611,j?.201:.246,.029)
   cut(sun,s*.797,.592,1.02,.24,.309,.386)
   beam(brass,s*.376,.223,.553,s*.766,.594,.542,.077)
   beam(brass,s*.377,.223,-.481,s*.766,.594,-.477,.077)
  }
  for(let j=-3;j<=3;j++)rod(brass,j*.144,.294,.994,.118,.198,.118,0,π/2)
 }else if(tier===11){

  skates(.48,A,.89,.96)
  rod(A,0,.182,0,1.84,.18,2.15,0,0,0,1,36)
  rod(sun,0,.265,0,1.69,.035,2.00,0,0,0,1,36)
  for(let j=0;j<24;j++){
   const a=j*τ/24
   box(j%3?A:P,.79*sin(a),.293,.94*cos(a),j%3?.031:.073,.035,j%3?.06:.14,0,0,a)
  }
  for(const s of sides)beam(P,s*.55,.19,-.45,s*.71,.57,-.66,.11)
  root.add(finish("Chronometer"))
  for(const s of sides){
   cog(P,0,0,0,.322);rod(A,0,0,.052,.2,.06,.2,0,π/2)
   const w=finish('Escapement'+s)
   w.position.set(s*.704,.51,-.66);root.add(w);clips.push(t=>w.rotation.z=s*t*1.7)
  }
  // Bridge over the tail
  box(A,0,.335,.94,1.035,.22,.22)
  for(const s of sides)ring(P,.13*s,.553,1.00,.15,.042)
  rod(P,0,.432,.995,.082,.235)
  for(let i=-4;i<=4;i++)box(brass,i*.115,.333,1.057,.048,.11,.023)
 }else if(tier===12){ // Ice axe with a split keel
  skates(.54,cobalt,1.19,1)
  plate(P,[[0,-1.49],[.85,-.47],[.71,.36],[.88,1.21],[0,.91],[-.88,1.21],[-.71,.36],[-.85,-.47]],.212,.15)
  for(const s of sides){
   beam(ice,0,.287,-1.46,.81*s,.287,-.45,.045)
   for(let j=0;j<3;j++){
    const x=s*(.65+.04*j),z=.65+j*.17
    cut(j===1?L:j?ice:A,x,.443+.04*j,z,.29,.55+.15*j,.27,-s*.38,.21)
   }
   cut(A,s*.61,.327,-.7,.41,.24,1.07,0,-.02,-s*.44)
  }
  cut(ice,0,.332,1,.69,.28,.37)
 }else if(tier===13){ // Shuriken runners with lacquered tips
  skates(.438,black,.93,1.12)
  const blade=[[0,-1.46],[.55,-.88],[.75,-.68],[1.25,-1.08],[.765,.04],[.77,.72],[1.04,1.36],[0,.81],[-1.04,1.36],[-.77,.72],[-.765,.04],[-1.25,-1.08],[-.75,-.68],[-.55,-.88]]
  plate(A,blade,.163,.12);plate(P,blade.map(p=>p.map(v=>v*.935)),.243,.08)
  for(const s of sides){
   plate(A,[[.256*s,.39],[.96*s,1.26],[.41*s,1.02]],.306,.041)
   beam(ash,s*.67,.25,.639,-s*.434,.47,1.043,.075)
   box(A,-s*.498,.502,1.073,.32,.114,.123,-s*.24,0,s*.32)
  }
  cut(L,0,.442,1.021,.31,.283,.122)
 }else if(tier===14){ // Manta, a bifurcated tail and bioluminescent spot rows
  orb(P,0,.202,-.07,1.82,.353,2.228);orb(A,0,.144,-.07,1.63,.242,2.08)
  for(const s of sides){
   const wing=[[-1.08,.23],[-.72,.35],[-.11,.34],[.65,.36],[1.36,.74],[1.134,.34],[.52,.205],[-.26,.15]]
   plate(P,wing,s*.68,.11,'zy')
   plate(A,[[.2,.72],[.58,.894],[1.46,1.316],[.98,.644]].map(([x,z])=>[s*x,z]),.288,.072)
   for(let i=0;i<5;i++)orb(L,s*(.49+.164*i),.346,.764+.104*i,.094,.041,.081)
   orb(ink,s*.37,.276,-.875,.22,.16,.173);orb(L,s*.364,.3,-.941,.122,.094,.097)
   beam(P,.29*s,.222,.713,.128*s,.355,1.51,.095)
   cut(L,.129*s,.362,1.511,.143,.152,.337)
  }
 }else if(tier===15){ // Feathered swan yacht
  skates(.488,brass)
  orb(A,0,.197,0,1.65,.246,2.38);orb(P,0,.226,0,1.688,.216,2.264)
  for(const s of sides){
   beam(brass,s*.61,.24,.361,s*.823,.57,.877,.091)
   for(let j=0;j<5;j++){
    const a=.225+j*.11
    orb(j===1?sun:P,s*(.743+.115*j),.48+.08*j,.39+.14*j,.34,.16,.881+j*.036,-s*a,-a,-s*.615)
   }
   ring(A,s*.684,.43,.58,.139,.038)
  }
  beam(P,0,.265,-.90,0,.695,-1.17,.14)
  orb(white,0,.72,-1.22,.245,.242,.284);cut(brass,0,.69,-1.391,.135,.095,.221)
  for(const s of sides)orb(black,s*.102,.756,-1.26,.065,.058,.069)
 }else if(tier===16){ // A lacquerware fan, radial ribs and sculpted cherry flowers
  skates(.44,ink)
  plate(A,[[0,-1.28],[.679,-.545],[.797,.815],[0,1.072],[-.797,.815],[-.679,-.545]],.19,.142)
  for(let j=-5;j<=5;j++){
   const a=j*.139,b=a-.0695,h=a+.0695
   const pt=(theta,r)=>[sin(theta)*r,cos(theta)*r-.983]
   plate(j%2?P:0xffe2d9,[[0,-.983],pt(b,2.018),pt(a,2.06),pt(h,2.018)],.257,.058)
   for(const r of [1.93,2.03])beam(brass,...[pt(b,r)[0],.296,pt(b,r)[1]],pt(h,r)[0],.296,pt(h,r)[1],.018)
   beam(brass,0,.305,-.98,pt(b,2)[0],.305,pt(b,2)[1],.019)
  }
  for(const s of sides){
   beam(A,s*.35,.205,.95,s*.75,.542,1.095,.066)
   blossom(s*.72,.544,1.084,.255)
   blossom(s*.495,.372,1.106,.16,A)
  }
 }else if(tier===17){ // Floating aurora ribbons and suspended hull
  orb(ink,0,.208,0,1.58,.209,2.13)
  for(let j=0;j<3;j++)ring([A,P,L][j],0,.084+j*.074,0,.652+j*.073,.038,π/2)
  for(const s of sides){
   for(let j=0;j<3;j++){
    const y=.4+j*.087
    const p=[[-1.123,y-.1],[-.822,y+.25],[-.22,y+.17],[.65,y-.01],[1.23,y+.16],[.81,y-.074],[-.29,y+.066],[-.75,y+.16]]
    plate([A,P,L][j],p,s*(.698+j*.037),.052,'zy')
   }
   cut(L,s*.734,.79,1.152,.171,.419,.18)
  }
  ring(P,0,.277,1.077,.15,.034)
 }else if(tier===18){ // Jagged obsidian dragster, broken basalt edge
  skates(.56,ash,1.11,.936)
  plate(P,[[0,-1.45],[.786,-.64],[.796,.86],[.438,1.34],[-.438,1.34],[-.796,.86],[-.786,-.64]],.164,.17)
  plate(A,[[0,-1.44],[.342,-.79],[0,.845],[-.342,-.79]],.267,.045)
  for(const s of sides){
   const p=[[-1.132,.27],[-.71,.401],[.217,.266],[1.32,.872],[.935,.273],[.57,.108],[-.74,.13]]
   plate(A,p,s*.68,.125,'zy');plate(black,p.map(([z,y])=>[z*.925,y*.878]),s*.736,.076,'zy')
   for(let j=0;j<2;j++)box(L,s*(.302-j*.2),.235,1.354,.164,.062,.034)
  }
  box(ash,0,.173,1.116,.359,.244,.33)
  box(A,0,.465,1.158,1.36,.102,.29)
  for(const s of sides)box(P,.49*s,.308,1.152,.067,.293,.169)
 }else if(tier===19){ // Saucer and tilted planetary orbit
  rod(P,0,.164,0,1.327,.197,1.705,0,0,0,1.423,30)
  orb(A,0,.24,0,1.967,.157,2.41)
  rod(ink,0,.276,0,1.592,.063,1.748,0,0,0,1,26)
  for(let i=0;i<16;i++){
   const a=τ*i/16
   orb(i%2?L:white,.923*cos(a),.272,1.138*sin(a),.123,.068,.123)
  }
  root.add(finish("Saturn body"))
  orb(violet,0,.281,0,1.25,.128,1.233)
  root.add(finish("Field"))
  ring(brass,0,.0,0,1.165,.026)
  orb(L,1.165,0,0,.267,.267,.267);orb(sea,-1.165,0,0,.198,.198,.198)
  const band=finish('Saturn');band.position.y=.394;band.rotation.x=1.32;root.add(band);clips.push(t=>band.rotation.z=t*.747)
 }else{ // Ivory parade coach, gilded scrolls and ruby crown at the stern
  skates(.601,brass,1.132,1.064)
  rod(A,0,.193,0,1.677,.104,2.28,0,0,0,1,10)
  rod(P,0,.258,0,1.626,.123,2.12,0,0,0,1,10)
  for(const s of sides){
   ring(A,s*.601,.29,-1.088,.215,.049,0,π/2)
   for(let j=0;j<4;j++)orb(j%2?P:brass,s*.60,.263+j*.073,.42+j*.206,.323,.189,.444)
   orb(P,s*.526,.331,-.747,.394,.236,.68)
   cut(ruby,s*.519,.49,-.95,.187,.252,.219)
  }
  const crown=[[-.44,.25],[.44,.25],[.551,.737],[.238,.498],[0,.808],[-.238,.498],[-.551,.737]]
  plate(brass,crown,1.039,.116,'xy')
  for(const x of [0,.523,-.523])orb(L,x,x?.74:.812,1.042,.116,.116,.116)
  box(ink,0,.301,1.096,.931,.073,.054)
  cut(ruby,0,.475,1.109,.265,.413,.151)
 }
 if(tier!==19&&tier!==9)root.add(finish('Chassis'+tier))
 k.free()
 return {scene:root,animate:t=>{for(const f of clips)f(t)}}
}

// Origin of each emitter is the exhaust lip. Positive local Z points aft.
export function buildRocket(T,tier){
 const root=new T.Group(),k=bench(T,tier),{P,A,L,box,orb,rod,ring,beam,cut,plate,cog,blossom,finish}=k
 const nozzles=[],clips=[]
 const quad=tier===13||tier===18
 for(const side of sides){
  const unit=new T.Group();unit.name=side<0?'JetL':'JetR'
  unit.position.set(side,.404,.926)
  // The compact geometry stays in the same attachment envelope on all 20 sleds.
  const tube=(c,z,r,l,f=1,n=16,y=0)=>rod(c,0,y,z,r,l,r,0,π/2,0,f,n)
  if(tier===11){
   cog(brass,0,0,0,.268)
   const w=finish('Governor');unit.add(w);w.position.z=-.129;clips.push(t=>w.rotation.z=t*2.26*side)
   tube(A,-.63,.41,.93);tube(P,-.573,.464,.418)
   for(const z of [-1.074,-.962,-.323])tube(brass,z,.479,.054)
   orb(brass,0,0,-1.067,.394,.397,.331)
   for(const s of sides)beam(A,.18*s,.09,-.264,.18*s,.268,-.936,.081)
   rod(black,0,.253,-.672,.132,.193);rod(brass,0,.352,-.672,.188,.046)
  }else if(tier===12){
   cut(A,0,0,-.678,.627,.599,1.127)
   for(let i=0;i<6;i++){
    const a=i*π/3
    cut(i%2?P:L,.19*sin(a),.19*cos(a),-.552,.18,.143,1.083)
   }
   tube(white,-.251,.452,.134,1,6);tube(A,-.154,.45,.072,.816,6)
   for(const s of sides)cut(ice,0,s*.158,-.84,.144,.24,.776)
  }else if(tier===13){
   for(const s of sides){
    tube(P,-.541,.257,1.038,1,8,s*.142)
    for(const z of [-.886,-.233])tube(A,z,.272,.076,1,8,s*.142)
    tube(ash,-1.148,.259,.202,0,8,s*.142)
    for(let i=0;i<5;i++)box(i%2?A:brass,s*.102,0,-.4-.093*i,.057,.107,.032,0,.25)
   }
   plate(ruby,[[-.6,.0],[-.196,.357],[-.239,.119],[-.053,0],[-.194,-.136],[-.258,-.298]],side*.133,.077,'zy')
  }else if(tier===14){
   orb(P,0,0,-.657,.512,.539,1.231)
   tube(ink,-.287,.406,.411)
   ring(L,0,0,-.385,.194,.031)
   for(const s of sides){
    plate(A,[[-.7,.14],[-.178,.366],[-.294,.165],[-.193,.029],[-.56,-.015]].map(([z,y])=>[z,y*s]),.04,.091,'zy')
    for(let j=0;j<4;j++)orb(L,s*.185,.173,-.83+.127*j,.071,.072,.069)
   }
   orb(white,.215*side,.051,-.936,.07,.137,.128);orb(black,.244*side,.061,-.952,.045,.068,.077)
  }else if(tier===15){
   tube(brass,-.439,.247,.726,1.597)
   orb(P,0,0,-.844,.312,.395,.675)
   for(let i=0;i<7;i++){
    const a=i*τ/7
    orb(i%2?P:sun,.177*sin(a),.177*cos(a),-.526,.13,.122,.679)
   }
   ring(A,0,0,-.204,.265,.026)
   for(let i=0;i<3;i++)orb(P,.116*side,.184+i*.051,-.467+.135*i,.108,.11,.481,0,-.412,-side*.24)
  }else if(tier===16){
   tube(A,-.74,.156,.916,1.472,9)
   for(const z of [-.9,-.782])tube(brass,z,.258,.066)
   orb(P,0,0,-.436,.488,.482,.665)
   for(let i=0;i<5;i++){
    const a=i*τ/5
    orb(i%2?P:pink,.157*sin(a),.157*cos(a),-.221,.234,.223,.325)
   }
   blossom(side*.06,.244,-.405,.139,white)
  }else if(tier===17){
   cut(L,0,0,-.624,.361,.365,.995)
   for(let j=0;j<6;j++)ring([A,P,L][j%3],0,0,-.184-.135*j,.213+.054*sin(j*.973),.036,.23*cos(j))
   for(const s of sides)beam(ink,.172*s,.0,-.951,.178*s,0,-.14,.049)
  }else if(tier===18){
   for(const s of sides){
    tube(black,-.683,.294,1.148,1,6,s*.139)
    tube(A,-.249,.309,.067,1,6,s*.139)
   }
   plate(P,[[0,.153],[-.128,.362],[-1.363,.193],[-1.051,-.23],[-.124,-.298]],side*.146,.101,'zy')
   for(let i=0;i<5;i++)box(i%2?flame:L,.207*side,0,-.378-i*.146,.034,.356,.064,0,.463)
   plate(A,[[-.74,.211],[-.08,.47],[-.188,.251]],0,.069,'zy')
  }else if(tier===19){
   orb(P,0,0,-.685,.497,.493,.941)
   tube(A,-.277,.331,.411);ring(L,0,0,-.336,.176,.021)
   for(const s of sides)ring(s>0?A:brass,0,0,-.657,.362,.03,1.05,s*.457)
   orb(L,.263*side,.155,-.81,.118,.119,.126)
   cut(L,0,0,-1.16,.227,.224,.335)
  }else{
   tube(brass,-.588,.267,.933,1.533,10)
   tube(P,-.769,.354,.623,1.282,10);tube(A,-.36,.436,.228,1.183,10)
   tube(ink,-.76,.423,.208);tube(brass,-1.073,.37,.079)
   orb(L,0,0,-1.136,.256,.259,.318)
   for(let i=0;i<8;i++){
    const a=τ*i/8
    cut(i%2?L:ruby,.222*sin(a),.222*cos(a),-.781,.101,.112,.147)
    rod(A,.2*sin(a),.2*cos(a),-.162,.153,.323,.143,0,π/2,0,.11,6)
   }
  }
  for(const s of quad?[-1,1]:[0]){
   const y=.14*s,d=quad?.235:.342
   tube(black,-.118,d*.84,.189,1.23,14,y)
   tube(tier===12?white:A,-.05,d,.06,1.055,tier===12?6:16,y)
   tube(ink,-.029,d*.765,.034,1,16,y)
   tube(L,-.017,d*.48,.025,1,16,y)
   if(!s)nozzles.push(unit)
   else{const tip=new T.Object3D();unit.add(tip);tip.position.y=y;nozzles.push(tip)}
  }
  unit.add(finish('Thruster'+tier));root.add(unit)
 }
 k.free()
 return {scene:root,nozzles,animate:t=>{for(const f of clips)f(t)}}
}

export function buildSling(T,tier){
 const scene=new T.Group(),k=bench(T,tier),{P,A,L,box,orb,rod,ring,beam,cut,plate,cog,blossom,finish}=k
 for(const s of sides){
  const o=new T.Object3D();o.name=s<0?'AnchorL':'AnchorR';o.position.set(s*2.063,1.536,0);scene.add(o)
  const X=x=>s*x
  if(tier===11){
   rod(A,X(2.28),.139,0,.794,.27);rod(P,X(2.28),.245,0,.634,.119)
   box(A,X(2.27),.873,0,.382,1.355,.292)
   cog(P,X(2.276),.739,.184,.357)
   cog(brass,X(2.062),1.536,0,.372)
   cog(A,X(2.588),1.274,0,.228)
   ring(sun,X(2.278),.74,.286,.177,.036)
  }else if(tier===12){
   for(let j=0;j<3;j++)cut([A,P,L][j],X(2.555-.196*j),.63+j*.15,0,.476,1.224+j*.316,.489,-s*(.325-.217*j))
   rod(ice,X(2.355),.093,0,.859,.173,.697,0,0,0,.742,6)
   cut(white,X(2.062),1.536,.134,.321,.526,.278)
  }else if(tier===13){
   for(const x of [2.061,2.617]){
    rod(black,X(x),.137,0,.332,.233)
    rod(A,X(x),.912,0,.185,1.723)
    for(const h of [.327,1.325,1.641])rod(brass,X(x),h,0,.214,.072)
   }
   box(P,X(2.327),1.797,0,1.28,.139,.389)
   box(A,X(2.327),1.484,0,1.09,.103,.246)
   for(const z of sides)box(P,X(2.327)+z*.649,1.839,0,.223,.138,.384,z*.32)
   cut(sun,X(2.323),1.525,.15,.202,.353,.103)
  }else if(tier===14){
   orb(P,X(2.366),.121,0,.941,.241,.767)
   for(let j=0;j<3;j++){
    let x=X(2.124+.226*j),y=.149
    for(let n=1;n<=7;n++){
     const xx=X(2.126+.226*j+.197*sin(n*.876+j*.245)),yy=.15+n*(.198-j*.026)
     beam(j===1?P:A,x,y,0,xx,yy,0,.192-.013*n)
     orb(j===1?P:A,xx,yy,0,.203-.013*n,.204-.013*n,.204-.013*n)
     orb(L,xx,yy,.106,.058,.064,.056);x=xx;y=yy
    }
    orb(j===0?white:L,x,y,0,.274,.273,.264)
   }
   ring(A,X(2.061),1.538,0,.186,.049)
  }else if(tier===15){
   rod(brass,X(2.111),.083,0,.618,.16)
   rod(white,X(2.111),.674,0,.24,1.139)
   for(let j=0;j<6;j++)orb(j%2?P:sun,X(2.52-j*.078),.818+j*.163,0,.173,1.044,.161,-s*(.527-j*.053))
   ring(brass,X(2.063),1.535,0,.24,.045)
   cut(L,X(2.063),1.535,0,.214,.419,.192)
  }else if(tier===16){
   box(A,X(2.334),.148,0,.53,.284,.471)
   beam(0x532b3a,X(2.336),.23,0,X(2.537),.869,.024,.199)
   beam(0x532b3a,X(2.537),.869,.024,X(2.012),1.714,0,.149)
   beam(0x532b3a,X(2.372),1.11,0,X(2.707),1.531,.02,.123)
   beam(0x532b3a,X(2.474),.745,0,X(2.024),1,.025,.096)
   for(const [x,y,c]of [[2.664,1.431,A],[2.498,1.626,P],[2.041,1.729,P],[2.082,1.033,A],[2.29,1.289,P]])
    blossom(X(x),y,.106,.263,c)
  }else if(tier===17){
   for(const [w,c] of [[.638,A],[.763,P],[.874,L]]){
    let p
    for(let i=0;i<=11;i++){
     const x=X(2.016+w*sin(i*.269)),y=.059+i*.148
     if(i)beam(c,p[0],p[1],0,x,y,0,.098)
     p=[x,y]
    }
   }
   rod(ink,X(2.168),.075,0,.594,.149)
   cut(L,X(2.063),1.536,0,.375,.514,.32)
   for(let j=0;j<4;j++)cut(P,X(2.102),.469+.209*j,0,.14,.207,.147)
  }else if(tier===18){
   plate(P,[[1.895,.025],[2.853,.025],[2.42,.675],[2.681,1.393],[2.038,1.79],[1.864,1.457],[2.142,.701]].map(([x,y])=>[X(x),y]),0,.347,'xy')
   for(let j=0;j<4;j++)box(j%2?L:A,X(2.292),.205+j*.322,.204,.577,.114,.086,-s*.307)
   cut(flame,X(2.09),1.512,.192,.417,.559,.299)
  }else if(tier===19){
   rod(P,X(2.415),.126,0,.583,.238)
   beam(A,X(2.414),.202,0,X(2.072),1.506,0,.084)
   for(let j=0;j<3;j++){
    orb([A,P,L][j],X(2.391-j*.124),.45+j*.349,0,.36-j*.063,.36-j*.063,.36-j*.063)
   }
   orb(P,X(2.061),1.536,0,.59,.59,.59)
   ring(brass,X(2.061),1.536,0,.474,.04,1.198,.406)
   ring(A,X(2.061),1.536,0,.391,.034,1.198,.406)
   orb(L,X(2.428),1.655,.17,.142,.142,.142)
  }else{
   for(const [c,h,d] of [[A,.123,.736],[white,.31,.571],[brass,1.332,.592],[P,1.468,.63]])rod(c,X(2.23),h,0,d,.189,d,0,0,0,1,8)
   rod(P,X(2.23),.803,0,.5,1.027,.5,0,0,0,.88,8)
   for(let j=0;j<6;j++){
    const a=τ*j/6
    rod(brass,X(2.23+.221*sin(a)),.867,.221*cos(a),.043,.881)
    rod(A,X(2.23+.253*sin(a)),1.706,.253*cos(a),.183,.432,.183,0,0,0,.155,6)
    orb(ruby,X(2.23+.253*sin(a)),1.93,.253*cos(a),.116,.116,.116)
   }
   cut(L,X(2.23),1.859,0,.394,.633,.391)
   cut(ruby,X(2.229),.92,.272,.218,.495,.158)
  }
  rod(ink,X(2.063),1.536,.076,.162,.236,.162,0,π/2)
  rod(L,X(2.063),1.536,.217,.119,.063,.119,0,π/2)
 }
 scene.add(finish('Launcher'+tier));k.free()
 return {scene}
}
