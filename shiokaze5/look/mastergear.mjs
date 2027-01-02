// A new vehicle every five levels. Visible trim has no effect on the physics.
const fleet=[
 ['郵便飛行機','管制塔','空冷プロペラ',0xffb82c,0xa8342b,0x344659],
 ['水上バス','港の係船柱','船外モーター',0x208e9c,0xfaf0d7,0xc6422c],
 ['寝台特急','踏切信号機','電動ファン',0x28508c,0xf6e8bc,0xb33627],
 ['救助艇','救命ポール','救助用ブースター',0xd84431,0xfff4d6,0x203e53],
 ['葉巻レーサー','ピットジャッキ','直列エンジン',0x23735b,0xf9e8ba,0x85432c],
 ['南極観測車','雪上クレーン','暖機ボイラー',0xf17a24,0x354857,0x17678d],
 ['銀色の旅客機','搭乗タラップ','双発タービン',0xb3c7d2,0x24639d,0xb23423],
 ['しんかい艇','潜望鏡','深海スクリュー',0xf2be33,0x21546d,0x37465c],
 ['スペースシャトル','整備用やぐら','補助ロケット',0xf8f5ed,0x293444,0xbb5425],
 ['空飛ぶ円盤','通信アンテナ','円盤エンジン',0x92c5c9,0xb3392c,0x324e6c]
]
export const MASTER_TIERS=Object.freeze(fleet.map(([sled,slingshot,rocket,primary,accent,glow],i)=>({
 tier:i+11,name:sled,sled,slingshot,rocket,primary,accent,glow,metal:.12,rough:.48,
 badge:String(i+11),css:'linear-gradient(160deg,#fffdf5,#dcebf0)',
 flame:[[0xe66427,0xffaf42,0xfff3ce],[0x367acf,0x72d4ef,0xedfcff],[0xee8c33,0xffce71,0xffffeb]][i%3]
})))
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
 const m=new T.MeshStandardMaterial({vertexColors:true,metalness:tier>10?.12:.17,roughness:tier>10?.48:.32})
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,11,7),gem=new T.OctahedronGeometry(.5)
 const tubes=new Map(),hues=new Map(),rings=new Map()
 const o=new T.Object3D(),n=new T.Matrix3(),point=new T.Vector3(),up=new T.Vector3(0,1,0)
 const pos=[],norm=[],clr=[],idx=[]
 function put(g,color,x,y,z,w=1,h=1,d=1,rz=0,rx=0,ry=0,q=null){
  o.position.set(x,y,z);o.scale.set(w,h,d)
  if(q)o.quaternion.copy(q)
  else o.rotation.set(rx,ry,rz,'YXZ')
  o.updateMatrix();n.getNormalMatrix(o.matrix)
  if(!hues.has(color))hues.set(color,new T.Color(color).multiplyScalar(tier<=10&&color===L?1.4:1))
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
 function finish(name){
  const geo=new T.BufferGeometry()
  for(const [k,v] of [['position',pos],['normal',norm],['color',clr]])geo.setAttribute(k,new T.Float32BufferAttribute(v,3))
  geo.setIndex(idx);geo.computeBoundingSphere();geo.computeBoundingBox()
  const mesh=new T.Mesh(geo,m);mesh.name=name
  pos.length=norm.length=clr.length=idx.length=0
  return mesh
 }
 function free(){for(const g of [cube,gem,sphere,...tubes.values(),...rings.values()])g.dispose()}
 return {P,A,L,box,orb,rod,ring,beam,cut,plate,finish,free}
}

export function buildSled(T,tier){
 const root=new T.Group(),k=bench(T,tier),{P,A,L,box,orb,rod,ring,beam,cut,plate,finish}=k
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
 }else{
  // Open decks keep both seals visible. Use the back of the vehicle for
  // recognition details as that is the angle seen on the slope.
  const glass=0x244259,al=0xb6c4c5,rubber=0x28323b
  const lamp=(x,y,z,c)=>rod(c,x,y,z,.102,.048,.102,0,π/2)
  const porthole=(s,x,y,z)=>{rod(al,s*x,y,z,.177,.045,.177,π/2);rod(glass,s*(x+.019),y,z,.129,.037,.129,π/2)}
  const mirror=(c,points,y,h)=>plate(c,[...points,...points.slice().reverse().map(([x,z])=>[-x,z])],y,h)
  const deck=(c,w,z=1.08)=>rod(c,0,.235,0,w,.145,2*z,0,0,0,1,20)
  if(tier===11){ // short-field monoplane with airmail markings
   skates(.38,rubber,.92,.86);deck(P,1.05,1.22)
   orb(P,0,.287,-.47,1.15,.342,1.52)
   mirror(P,[[1.16,-.58],[1.28,-.41],[1.23,-.04],[.54,.11]],.28,.085)
   for(const s of sides){
    for(const x of [.934,1.064])box(x<1?A:white,x*s,.326,-.298,.12,.018,.543)
    box(A,s*.487,.258,.878,.55,.08,.35)
    lamp(s*.635,.258,1.04,white)
   }
   plate(A,[[.48,.24],[.8,.682],[1.026,.712],[1.1,.248]],0,.084,'zy')
   box(white,0,.473,.916,.104,.084,.301)
   rod(rubber,0,.37,-1.17,.35,.178,.35,0,π/2)
   root.add(finish('Mailplane'))
   for(const s of sides){orb(rubber,0,s*.181,0,.087,.37,.046);box(P,0,s*.311,0,.074,.054,.05)}
   orb(al,0,0,0,.17,.17,.17)
   const fan=finish('Propeller');fan.position.set(0,.37,-1.285);root.add(fan);clips.push(t=>fan.rotation.z=t*11)
  }else if(tier===12){
   for(const s of sides){
    orb(A,s*.58,.147,0,.377,.274,2.31)
    box(P,s*.58,.193,.08,.37,.1,1.86)
    for(let j=0;j<3;j++)porthole(s,.755,.18,.53-.42*j)
   }
   mirror(P,[[.19,-1.28],[.74,-.71],[.74,1.04]],.277,.1)
   for(const z of [-.92,.974]){
    box(A,0,.416,z,1.12,.269,.194)
    for(let i=-2;i<=2;i++)box(glass,i*.204,.449,z,.171,.156,.211)
    box(P,0,.57,z,1.21,.055,.248)
   }
   ring(0xe65532,0,.383,1.116,.15,.046)
   for(const s of sides)box(white,.15*s,.383,1.117,.086,.06,.099)
  }else if(tier===13){
   skates(.49,black);box(P,0,.245,0,1.42,.229,2.27)
   for(const s of sides){
    box(P,s*.661,.39,0,.112,.28,2.15)
    box(A,s*.715,.382,0,.02,.054,2.16)
    for(let j=-3;j<=3;j++)box(glass,s*.722,.483,.272*j,.023,.118,.21)
    for(const z of [-.68,.68])rod(rubber,s*.598,.122,z,.237,.147,.237,π/2)
   }
   for(const z of [-1.054,1.054]){
    box(P,0,.426,z,1.416,.447,.201)
    box(al,0,.668,z,1.406,.073,.235)
    for(const s of sides){
     box(A,s*.366,.496,z,.466,.234,.224);box(glass,s*.366,.496,z,.415,.189,.232)
     lamp(s*.506,.292,z*1.1,z>0?ruby:sun)
    }
    box(A,0,.443,z,.191,.348,.245)
   }
  }else if(tier===14){
   deck(P,1.58);rod(rubber,0,.155,0,1.719,.178,2.38,0,0,0,1,24)
   for(const s of sides){
    orb(P,.65*s,.324,0,.291,.279,1.93)
    for(const z of [-.55,.54])box(A,s*.649,.34,z,.273,.23,.093)
    ring(rubber,s*.398,.504,.989,.307,.054)
    for(let j=0;j<4;j++)orb(al,s*.398+.136*sin(j*π/2),.504+.136*cos(j*π/2),.992,.11,.335,.051,-j*π/2)
    orb(P,s*.398,.504,1.019,.146,.146,.096)
   }
   box(A,0,.363,-.864,.972,.157,.281)
   box(P,0,.457,-.864,.46,.044,.125);box(P,0,.457,-.864,.13,.044,.25)
  }else if(tier===15){
   deck(P,1.215);orb(P,0,.293,-.683,.871,.311,1.303)
   box(A,0,.44,-.79,.117,.022,.439)
   for(const s of sides){
    for(const z of [-.81,.76]){
     rod(rubber,s*.665,.203,z,.406,.279,.406,π/2)
     rod(al,s*.811,.203,z,.252,.05,.252,π/2)
     rod(P,s*.839,.203,z,.145,.045,.145,π/2)
     beam(al,s*.184,.21,z,s*.66,.21,z,.064)
    }
    for(let j=0;j<3;j++)rod(al,s*(.333+j*.093),.319,1.003,.085,.245,.085,0,π/2)
    box(A,s*.523,.428,.924,.083,.356,.111)
   }
   box(P,0,.59,.96,1.44,.075,.29)
   for(const s of sides)box(A,s*.643,.639,.96,.09,.028,.291)
   lamp(0,.35,1.089,ruby)
  }else if(tier===16){
   box(P,0,.301,0,1.321,.221,1.972)
   for(const s of sides){
    box(A,s*.596,.153,0,.343,.258,2.15)
    for(let j=-5;j<=5;j++)box(rubber,.596*s,.154,j*.207,.368,.302,.114)
    for(let j=-2;j<=2;j++)rod(al,.788*s,.162,j*.399,.232,.035,.232,π/2)
    box(P,.612*s,.37,0,.393,.08,2.16)
    box(P,s*.57,.39,.917,.303,.35,.276)
    lamp(s*.57,.477,1.057,ruby)
   }
   box(A,0,.229,-1.206,1.56,.31,.084,0,-.19)
   box(al,0,.074,-1.234,1.59,.048,.09)
   box(P,0,.365,1.022,.841,.294,.124)
   for(let j=-3;j<=3;j++)box(A,j*.092,.397,1.093,.055,.165,.04)
  }else if(tier===17){
   skates(.32,ash,.899,.778);deck(P,1.01,1.32)
   orb(P,0,.315,-.455,1.146,.4,1.721)
   mirror(P,[[.52,-.614],[1.42,-.005],[1.413,.229],[.42,.061]],.271,.089)
   for(const s of sides){
    rod(A,s*1.195,.243,-.263,.233,.56,.233,0,π/2)
    rod(black,s*1.195,.243,-.55,.173,.031,.173,0,π/2)
    for(let i=0;i<5;i++)orb(glass,.507*s,.295,.19*i-.58,.08,.076,.087)
    box(A,.472*s,.317,.939,.512,.071,.25)
   }
   plate(A,[[.52,.26],[1.071,.789],[1.273,.789],[1.167,.279]],0,.074,'zy')
   box(white,0,.582,1.076,.091,.101,.298)
   orb(glass,0,.455,-.962,.689,.13,.326)
  }else if(tier===18){
   skates(.449,A,.916,.929);deck(P,1.467)
   orb(P,0,.303,-.78,1.34,.559,.927)
   orb(glass,0,.338,-1.087,.78,.345,.393)
   for(const s of sides){
    rod(P,.611*s,.34,0,.32,1.754,.317,0,π/2)
    for(const z of [-.54,-.21,.12,.45])porthole(s,.764,.346,z)
    box(A,.617*s,.314,.838,.34,.061,.437)
   }
   ring(A,0,.355,1.016,.301,.051)
   for(let i=0;i<3;i++)orb(0xcd8444,.119*cos(i*τ/3),.355+.119*sin(i*τ/3),1.031,.294,.118,.071,i*τ/3+.27)
   orb(al,0,.355,1.052,.121,.121,.11)
  }else if(tier===19){
   skates(.331,A,.91,.93)
   mirror(A,[[.109,-1.34],[.464,-.966],[1.31,.459],[1.274,.629],[.442,.836]],.176,.114)
   mirror(P,[[.108,-1.284],[.441,-.922],[1.23,.453],[.409,.745]],.259,.08)
   orb(P,0,.31,-.599,1.07,.362,1.402)
   orb(A,0,.424,-1,.622,.125,.35)
   for(const s of sides){
    rod(P,s*.413,.306,.639,.382,.765,.382,0,π/2)
    rod(A,s*.413,.304,1.056,.233,.161,.233,0,π/2,0,1.45)
    plate(P,[[.415,.348],[.862,.781],[1.022,.779],[.937,.314]],.41*s,.07,'zy')
    box(A,.41*s,.675,.888,.092,.048,.179)
   }
  }else{
   rod(A,0,.144,0,1.293,.236,1.476,0,0,0,1.291,28)
   rod(al,0,.242,0,1.797,.108,2.306,0,0,0,1.04,28)
   rod(P,0,.321,0,1.891,.091,2.42,0,0,0,.724,28)
   ring(glass,0,.387,0,.608,.049,π/2)
   for(let i=0;i<16;i++){
    const a=τ*i/16
    orb(i%2?sun:A,.911*cos(a),.271,1.16*sin(a),.122,.093,.121)
   }
   for(const s of sides){
    beam(al,.52*s,.36,.6,.64*s,.669,.907,.043)
    orb(A,.64*s,.669,.907,.145,.145,.145)
   }
  }
 }
 if(tier!==11&&tier!==9)root.add(finish('Chassis'+tier))
 k.free()
 return {scene:root,animate:t=>{for(const f of clips)f(t)}}
}

// Local zero is the exhaust lip. Retain the double outlets for 13 and 18.
export function buildRocket(T,tier){
 const root=new T.Group(),k=bench(T,tier),{P,A,L,box,orb,rod,ring,beam,plate,finish}=k
 const nozzles=[],clips=[],al=0xafbdc2,steel=0x374856
 const twin=tier===13||tier===18
 for(const side of sides){
  const unit=new T.Group();unit.name=side<0?'JetL':'JetR'
  unit.position.set(side,.404,.926)
  const tube=(c,z,w,l,f=1,y=0,n=16)=>rod(c,0,y,z,w,l,w,0,π/2,0,f,n)
  function rotor(y,z,r,n,c,rate){
   for(let i=0;i<n;i++){
    const a=i*τ/n
    orb(c,.53*r*cos(a),.53*r*sin(a),0,r,.34*r,.047,a+.27)
   }
   orb(steel,0,0,0,r*.54,r*.54,.09)
   const fan=finish('Impeller');unit.add(fan);fan.position.set(0,y,z);clips.push(t=>fan.rotation.z=t*rate*side)
  }
  if(tier===11){
   rotor(0,-1.134,.277,3,steel,10)
   tube(P,-.67,.407,.842);tube(A,-.292,.394,.289,.751)
   for(let j=0;j<4;j++)tube(steel,-1.032+.068*j,.443,.032)
   tube(white,-.458,.417,.093)
  }else if(tier===12){
   tube(steel,-.552,.257,.925)
   box(P,0,.082,-.747,.401,.333,.682)
   orb(P,0,.087,-1.076,.404,.335,.287)
   box(A,0,.222,-.78,.42,.08,.62)
   for(let j=0;j<3;j++)box(ink,side*.204,.085,-.866+j*.132,.026,.038,.082)
   ring(al,0,0,-.197,.201,.031)
   for(const s of sides)box(P,0,s*.168,-.291,.067,.197,.293)
  }else if(tier===13){
   for(const s of sides){
    tube(P,-.592,.264,.851,1,s*.139)
    tube(al,-.229,.274,.081,1,s*.139)
    orb(A,0,s*.139,-1.01,.25,.248,.247)
   }
   box(P,0,0,-.673,.332,.47,.43)
   for(const j of [-.78,-.58])box(A,0,0,j,.347,.477,.054)
  }else if(tier===14){
   tube(P,-.671,.428,.948)
   orb(P,0,0,-1.123,.425,.423,.345)
   for(const j of [-.922,-.501])tube(white,j,.444,.118)
   tube(steel,-.24,.467,.112)
   for(const j of [-.094,.094])box(steel,side*.218,j,-.709,.052,.05,.616)
   plate(P,[[-.623,.129],[-.204,.347],[-.16,.212]],0,.06,'zy')
  }else if(tier===15){
   tube(P,-.719,.381,.771)
   orb(P,0,0,-1.075,.378,.382,.467)
   for(const s of sides){
    for(let j=0;j<4;j++)rod(al,.153*s,.118,-.856+.133*j,.124,.212,.111,-s*.574)
    rod(steel,s*.168,.166,-.5,.081,.778,.081,0,π/2)
   }
   tube(A,-.316,.375,.19,.792)
  }else if(tier===16){
   tube(A,-.701,.443,.867)
   tube(P,-.669,.471,.498)
   tube(al,-.229,.422,.144,.817)
   for(const j of [-.962,-.388])tube(steel,j,.486,.085)
   for(let j=0;j<4;j++)box(steel,side*.235,0,-.788+.087*j,.052,.181,.044)
   box(P,0,.25,-.707,.18,.135,.43)
  }else if(tier===17){
   rotor(0,-1.104,.22,8,al,8)
   tube(P,-.672,.537,.74,.884)
   tube(ink,-1.068,.478,.066)
   ring(al,0,0,-1.125,.245,.036)
   tube(A,-.415,.509,.146)
   tube(steel,-.246,.421,.212,.736)
   box(A,0,.237,-.623,.103,.182,.364)
  }else if(tier===18){
   tube(P,-.816,.452,.603)
   orb(A,0,0,-1.111,.443,.443,.319)
   for(const s of sides){
    tube(A,-.367,.282,.486,1,s*.14)
    ring(al,0,s*.14,-.202,.127,.021)
    box(P,side*.11,s*.136,-.388,.083,.134,.325)
   }
   for(let j=0;j<3;j++)rod(steel,side*.218,0,-.96+j*.148,.106,.05,.106,π/2)
  }else if(tier===19){
   tube(P,-.716,.353,.814)
   tube(P,-1.176,.353,.296,.16)
   tube(A,-.324,.403,.153,.67)
   tube(steel,-.194,.245,.245,1.61)
   for(const z of [-1.03,-.91,-.49])tube(A,z,.36,.057)
   for(const s of sides)plate(A,[[-.737,.13*s],[-.28,.323*s],[-.192,.101*s]],0,.045,'zy')
  }else{
   orb(P,0,0,-.724,.487,.481,.87)
   tube(steel,-.443,.33,.674)
   for(const z of [-.716,-.605,-.494])tube(al,z,.536,.052)
   tube(A,-.246,.539,.172,.804)
   ring(white,0,0,-.152,.208,.027)
   orb(A,0,0,-1.118,.26,.26,.249)
  }
  for(const s of twin?[-1,1]:[0]){
   const y=.14*s,w=twin?.237:.338
   tube(steel,-.105,w*.85,.161,1.21,y)
   tube(al,-.049,w,.069,1,y)
   tube(black,-.023,w*.789,.043,1,y)
   tube(tier%3===0?sun:0x95d0df,-.014,w*.48,.026,1,y)
   if(!s)nozzles.push(unit)
   else{const tip=new T.Object3D();unit.add(tip);tip.position.y=y;nozzles.push(tip)}
  }
  unit.add(finish('Thruster'+tier));root.add(unit)
 }
 k.free()
 return {scene:root,nozzles,animate:t=>{for(const f of clips)f(t)}}
}

// Keep both pivots at the original world coordinates in every design.
export function buildSling(T,tier){
 const scene=new T.Group(),k=bench(T,tier),{P,A,L,box,orb,rod,ring,beam,plate,finish}=k
 const al=0xb7c3c5,steel=0x354552,glass=0x26495b
 for(const s of sides){
  const pivot=new T.Object3D();pivot.name=s<0?'AnchorL':'AnchorR'
  const x=s*2.063
  pivot.position.set(x,1.536,0);scene.add(pivot)
  const base=(c,w)=>{box(steel,x,.065,0,w,.13,.612);box(c,x,.154,0,w*.833,.119,.492)}
  if(tier===11){
   base(A,.731)
   rod(white,x,.68,0,.46,1.094,.46,0,0,0,.695,8)
   for(const y of [.411,.806])rod(P,x,y,0,y<.5?.442:.391,.183,.442,0,0,0,.935,8)
   rod(A,x,1.231,0,.753,.101,.72,0,0,0,1,8)
   rod(glass,x,1.401,0,.586,.261,.55,0,0,0,1.161,8)
   for(const j of [-1,1])box(white,x+j*.197,1.404,.254,.028,.285,.029)
   rod(P,x,1.604,0,.833,.179,.787,0,0,0,.548,8)
   orb(A,x,1.747,0,.134,.152,.134)
  }else if(tier===12){
   base(P,.81);rod(P,x,.817,0,.426,1.421)
   for(const y of [.48,.87,1.25])rod(A,x,y,0,.441,.191)
   for(let j=0;j<3;j++)ring(0x966341,x,.312+.067*j,0,.236,.042,π/2)
   rod(steel,x,1.524,0,.673,.183)
   orb(al,x,1.617,0,.653,.136,.653)
  }else if(tier===13){
   base(steel,.592)
   for(let i=0;i<8;i++)rod(i%2?black:0xeeb340,x,.256+i*.178,0,.194,.186)
   for(const j of [-1,1])box(A,x,1.758,0,.875,.117,.112,j*.563)
   for(const j of [-1,1]){
    rod(black,x+j*.178,1.265,.1,.328,.247,.328,0,π/2)
    rod(j===s?ruby:0x9e271c,x+j*.178,1.265,.236,.226,.059,.226,0,π/2)
   }
  }else if(tier===14){
   base(A,.706);rod(al,x,.89,0,.181,1.466)
   ring(P,x,.817,.131,.333,.097)
   for(const j of [-1,1]){
    box(A,x+j*.329,.817,.143,.193,.146,.203)
    box(A,x,.817+j*.329,.143,.146,.193,.203)
   }
   rod(P,x,1.489,0,.347,.311)
   orb(P,x,1.664,0,.34,.202,.34)
  }else if(tier===15){
   base(P,.847)
   for(const j of [-1,1]){
    beam(steel,x+j*.296,.17,0,x,.768,0,.112)
    beam(P,x,.768,0,x+j*.218,1.323,0,.119)
    rod(A,x+j*.316,.151,.268,.228,.176,.228,0,π/2)
   }
   rod(al,x,.81,0,.14,1.415)
   box(P,x,1.45,0,.656,.252,.31)
   for(const j of [-1,1])for(let i=0;i<2;i++)box(i?A:black,x+j*.216,1.392+.118*i,.16,.11,.115,.025)
   beam(steel,x+s*.26,.193,0,x+s*.619,1.018,0,.064)
   box(A,x+s*.633,1.058,0,.142,.23,.136,-s*.41)
  }else if(tier===16){
   base(A,.869)
   const u=x+s*.264
   beam(P,u,.178,0,u,1.617,0,.269)
   for(let i=0;i<4;i++)box(A,u,.359+i*.249,.144,.27,.096,.041,-s*.32)
   beam(al,u,.908,0,x-s*.219,1.487,0,.093)
   box(P,x,1.561,0,.788,.175,.363)
   rod(A,x,1.536,.174,.345,.154,.345,0,π/2)
  }else if(tier===17){
   base(A,.887)
   for(const j of [-1,1]){
    beam(P,x+j*.267,.155,.19,x+j*.267,1.557,-.16,.088)
    beam(A,x+j*.267,.155,-.23,x+j*.267,1.484,-.16,.061)
   }
   for(let i=0;i<6;i++)box(i===5?A:P,x,.323+.231*i,.159-.065*i,.575,.085,.277)
   box(A,x,1.536,0,.747,.176,.353)
  }else if(tier===18){
   rod(A,x,.131,0,.798,.261);rod(P,x,.733,0,.422,1.152)
   rod(al,x,1.311,0,.282,.58)
   for(let j=0;j<3;j++)rod(A,x,.305+j*.26,0,.455,.055)
   rod(P,x,1.548,.019,.443,.516,.451,0,π/2)
   ring(A,x,1.548,.276,.197,.042)
   rod(glass,x,1.548,.283,.316,.07,.316,0,π/2)
  }else if(tier===19){
   base(A,.781)
   for(const j of [-1,1])box(P,x+j*.239,.864,0,.083,1.528,.212)
   for(let i=0;i<4;i++)beam(L,x-.237,.216+i*.322,.026,x+.237,.537+i*.322,.026,.071)
   for(const y of [.587,1.547])box(A,x,y,0,.728,.159,.371)
   box(P,x,1.704,0,.617,.157,.306)
   for(const j of [-1,1])orb(ruby,x+j*.22,1.811,0,.096,.115,.096)
  }else{
   base(P,.786);rod(steel,x,.86,0,.258,1.481)
   for(let i=0;i<4;i++)rod(al,x,.35+i*.124,0,.439,.06)
   rod(P,x,1.488,-.128,.173,.352,.17,0,π/2,0,4.42)
   ring(al,x,1.486,.062,.385,.042)
   for(const j of [-1,1])beam(steel,x+.31*j,1.5,.051,x,1.536,.354,.039)
   rod(A,x,1.536,.208,.104,.402,.104,0,π/2)
   orb(A,x,1.536,.421,.148,.148,.148)
  }
  rod(steel,x,1.536,.178,.152,.363,.152,0,π/2)
  rod(tier===20?A:al,x,1.536,.367,.107,.064,.107,0,π/2)
 }
 scene.add(finish('Launcher'+tier));k.free()
 return {scene}
}
