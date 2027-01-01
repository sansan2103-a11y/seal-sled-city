// Textures are generated once. Local metre coordinates: +x right, -z downhill.

const clamp=t=>Math.min(1,Math.max(0,t))
export function rng(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
function texture(T,bytes,w,h,tile=false){
 const t=new T.DataTexture(bytes,w,h)
 if(tile)t.wrapS=t.wrapT=T.RepeatWrapping
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
 t.generateMipmaps=true;t.needsUpdate=true
 return t
}
function frost(T,n){
 const rand=rng(41),a=new Uint8Array(n*n*4),noise=new Float32Array(n*n)
 for(let f=4,amp=.54;f<=n;f*=2,amp*=.65){
  const vals=Float32Array.from({length:f*f},()=>rand()-.5)
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const x=j*f/n,y=i*f/n,u=x|0,v=y|0,s=(u+1)%f,t=(v+1)%f
   let p=x-u,q=y-v;p=p*p*(3-2*p);q=q*q*(3-2*q)
   noise[i*n+j]+=amp*((vals[v*f+u]*(1-p)+vals[v*f+s]*p)*(1-q)+(vals[t*f+u]*(1-p)+vals[t*f+s]*p)*q)
  }
 }
 const count=6,sites=Array.from({length:count**2},()=>[rand()*.9,rand()*.9])
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const k=i*n+j,N=noise[k],x=j*count/n+.22*N,y=i*count/n+.14*noise[(k+139)%noise.length]
  let d=9,b=9
  for(let cy=Math.floor(y)-1;cy<=Math.floor(y)+1;cy++)for(let cx=Math.floor(x)-1;cx<=Math.floor(x)+1;cx++){
   const h=sites[((cy+count)%count)*count+(cx+count)%count]
   const z=(cx+h[0]-x)**2+(cy+h[1]-y)**2
   if(z<d){b=d;d=z}else if(z<b)b=z
  }
  a[4*k]=255*clamp(.5+N*1.65);a[4*k+1]=rand()*255
  a[4*k+2]=255*clamp(1-(Math.sqrt(b)-Math.sqrt(d))*66)
  a[4*k+3]=rand()>.985?255:0
 }
 return texture(T,a,n,n,true)
}
function atlas(T,res,{patches,obstacles,goal}){
 const w=104*res,h=(goal+56)*res,a=new Uint8Array(w*h*4)
 function stamp(x,d,rx,rd,ch,strength=1,slant=0){
  for(let i=Math.max(0,Math.floor((d+20-rd)*res));i<Math.min(h,(d+20+rd)*res);i++){
   const dz=((i+.5)/res-20-d)/rd,c=x+dz*slant
   for(let j=Math.max(0,Math.floor((c+52-rx)*res));j<Math.min(w,(c+52+rx)*res);j++){
    const dx=((j+.5)/res-52-c)/rx,l=1-Math.sqrt(dx*dx+dz*dz),k=4*(i*w+j)+ch
    a[k]=Math.max(a[k],255*strength*clamp(ch===3?l*2.7:l*Math.min(rx,rd)*1.7+.5))
   }
  }
 }
 for(const [ch,type] of ['ice','deep','slush'].entries())for(const p of patches[type])stamp(...p,ch)
 for(const {x,d,type,w,l,h} of obstacles){
  const rad=type==='pine'?1.92:w
  stamp(x,d,rad*1.48,l*1.58+.6,3,.71)
  stamp(x+h*.37,d-h*.21,rad*1.5,l+h*.36,3,.63,-.65*h)
 }

 return texture(T,a,w,h)
}
function voidTex(T,{goal,bridges,hasFloor}){
 if(!bridges?.length){return texture(T,new Uint8Array([255,0,0,255]),1,1)}
 const w=416,h=Math.min(4096,Math.round((goal+56)*1.4)),a=new Uint8Array(w*h*4)
 const resX=w/104,resZ=h/(goal+56)
 for(let i=0;i<h;i++){
  const d=(i+.5)/resZ-20
  for(let j=0;j<w;j++){
   const x=(j+.5)/resX-52
   const ok=hasFloor(d,x,0)
   const inner=ok&&hasFloor(d,x,-.9)&&hasFloor(d-.9,x,0)&&hasFloor(d+.9,x,0)
   const k=4*(i*w+j)
   a[k]=ok?255:0
   a[k+1]=ok&&!inner?255:0
   a[k+2]=0;a[k+3]=255
  }
 }
 return texture(T,a,w,h)
}
const vert=`
varying vec3 P,N;
void main(){P=position;N=normal;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}
`
const frag=`
varying vec3 P,N;
uniform sampler2D atlas,grain,voidMap;
uniform vec3 sled;
uniform vec3 haze;
uniform float farFog,lengthM,night,amusement,clocktower,mirrorpalace,ninjacastle,abysszone,skyzone,stageStyle,hasVoid,uraMode;
void main(){
 vec2 p=vec2(P.x,-P.z);
 float dst=distance(P,cameraPosition);
 vec4 a=texture2D(grain,p/16.);
 vec4 b=texture2D(grain,(p+4.2)/3.8);
 vec4 c=texture2D(grain,p/32.+.41);
 vec2 rawUv=(p+vec2(52.,20.))/vec2(104.,lengthM);
 float cliffEdge=0.;
 if(hasVoid>.5){
  vec4 vm=texture2D(voidMap,rawUv);
  if(vm.r<.46)discard;
  cliffEdge=smoothstep(.25,.75,vm.g);
 }
 vec2 uv=(p+vec2(52.,20.)+.34*(a.rr-.5)+.07*(b.rr-.5))/vec2(104.,lengthM);
 vec4 m=texture2D(atlas,uv);
 float ice=smoothstep(.06,.94,m.r);
 float deep=smoothstep(.05,.95,m.g);
 float speck=(b.g-.5)*.16;
 float banks=clamp((.7*c.r+.3*a.r),0.,1.);
 vec3 V=normalize(cameraPosition-P);
 vec3 L=normalize(vec3(-.72,.95,-.46));
 vec3 n=normalize(N+vec3(a.r-.5,0.,c.r-.5)*(.1+deep*.3)+vec3(b.g-.5,0.,b.r-.5)*.062);
 float diffuse=dot(n,L);
 vec3 lo=vec3(.46,.69,.94), hi=vec3(1.,.982,.947);
 vec3 snow=mix(lo,hi,clamp(.46+(diffuse-.58)*1.15+.49*(banks-.5),0.,1.));
 snow+=.08*(a.r-.5)+.055*(b.r-.5)+speck;
 snow=mix(snow,vec3(.36,.46,.73)+.22*banks+.13*(a.r-.5)+speck,deep);
 vec3 R=reflect(-V,n);
 float fres=pow(1.-clamp(dot(n,V),0.,1.),3.);
 float gloss=pow(max(0.,dot(R,normalize(vec3(-.19,.44,-1.)))),78.);
 float line=a.b*smoothstep(.26,.64,c.r);
 vec3 blue=mix(vec3(.006,.15,.45),vec3(.11,.73,.98),banks*.77+.21*a.r);
 blue=mix(blue,vec3(.72,.97,1.),.46*fres+.08*max(0.,R.y));
 blue+=vec3(.38,.34,.28)*(line+.25*c.b+.16*b.r)+.55*gloss;
 blue+=.42*(1.-ice);
 vec3 col=mix(snow,blue,ice);
 col=mix(col,vec3(.17,.31,.44)+.19*a.r+.14*b.r,m.b);
 float edge=smoothstep(41.3,42.7,abs(p.x));col=mix(col,vec3(.39,.62,.83),edge*.68);
 vec2 dp=p-sled.xy;
 float contact=exp(-dot(dp*vec2(.81,.68),dp*vec2(.81,.68))*1.26);
 float shadowLobe=exp(-dot(dp-vec2(.68,-.45),dp-vec2(.68,-.45))*.65);
 float sh=max(.7*m.a,(.66*contact+.36*shadowLobe)/(1.+.65*sled.z));
 col*=mix(vec3(1.),vec3(.17,.36,.60),min(sh,1.));
 float spark=smoothstep(.45,.97,a.a)*smoothstep(.22,.65,b.r)*(1.-smoothstep(7.,19.,dst));
 col+=spark*(1.-sh)*.92;
 col*=mix(vec3(.91,.78,.87),vec3(.37,.57,.86),night);
 col+=mix(vec3(.21,.074,.016),vec3(.024,.043,.16),night)*(1.-min(sh,1.))*(.5+.5*banks);
 col=mix(col,haze,smoothstep(38.,farFog,dst)*.96);
 if(amusement>.5){
 float inside=amusement*smoothstep(704.,721.,p.y)*(1.-smoothstep(997.,1013.,p.y));
 vec3 carpet=mix(vec3(.10,.022,.132),vec3(.036,.08,.15),banks);
 float braid=1.-smoothstep(.075,.22,abs(abs(p.x)-21.55));
 float pool=pow(max(0.,cos(p.y*.34)),4.)*exp(-abs(p.x)*.14);
 carpet+=vec3(.08,.035,.11)*banks+.28*vec3(.41,.91,.82)*pool+vec3(.69,.33,.06)*braid;
 carpet=mix(carpet,col,ice*.70);
 col=mix(col,carpet*(1.-.68*sh),inside);
 }
 if(clocktower>.5){
 float inside=clocktower*smoothstep(854.,874.,p.y)*(1.-smoothstep(1232.,1250.,p.y));
 vec3 floorTone=mix(vec3(.18,.10,.055),vec3(.12,.068,.045),banks);
 float brassTrim=1.-smoothstep(.08,.24,abs(abs(p.x)-22.5));
 float glow=pow(max(0.,cos(p.y*.28)),4.)*exp(-abs(p.x)*.12);
 floorTone+=vec3(.07,.045,.02)*banks+.26*vec3(.96,.72,.28)*glow+vec3(.78,.56,.18)*brassTrim;
 floorTone=mix(floorTone,col,ice*.76);
 col=mix(col,floorTone*(1.-.65*sh),inside);
 }
 if(mirrorpalace>.5){
 float inside=mirrorpalace*smoothstep(934.,954.,p.y)*(1.-smoothstep(1392.,1412.,p.y));
 vec3 floorTone=mix(vec3(.07,.09,.22),vec3(.13,.07,.25),banks);
 float silverLine=1.-smoothstep(.08,.24,abs(abs(p.x)-23.0));
 float glow=pow(max(0.,cos(p.y*.30)),4.)*exp(-abs(p.x)*.13);
 floorTone+=vec3(.04,.07,.14)*banks+.30*vec3(.35,.94,.95)*glow+vec3(.78,.86,1.)*silverLine;
 floorTone=mix(floorTone,col,ice*.76);
 col=mix(col,floorTone*(1.-.65*sh),inside);
 }
 if(ninjacastle>.5){
 float inside=ninjacastle*smoothstep(1044.,1064.,p.y)*(1.-smoothstep(1542.,1562.,p.y));
 vec3 floorTone=mix(vec3(.16,.07,.09),vec3(.11,.06,.14),banks);
 float redLine=1.-smoothstep(.08,.24,abs(abs(p.x)-23.0));
 float glow=pow(max(0.,cos(p.y*.28)),4.)*exp(-abs(p.x)*.13);
 floorTone+=vec3(.06,.03,.05)*banks+.28*vec3(.98,.62,.20)*glow+vec3(.86,.22,.22)*redLine;
 floorTone=mix(floorTone,col,ice*.76);
 col=mix(col,floorTone*(1.-.65*sh),inside);
 }
 if(abysszone>.5){
 float caustic=pow(.5+.5*sin(p.x*.52+sin(p.y*.28)*1.8)*cos(p.y*.42-sin(p.x*.25)*1.6),2.);
 vec3 seabed=mix(vec3(.07,.32,.46),vec3(.12,.56,.68),banks)+vec3(.24,.88,.94)*caustic*.42;
 vec3 seaIce=mix(vec3(.18,.88,.96),vec3(.74,1.,1.),banks+.3*fres);
 vec3 outerSea=mix(seabed,seaIce,ice*.82);
 outerSea=mix(outerSea,vec3(.04,.18,.28),deep*.72);
 col=mix(outerSea*(1.-.48*sh),haze,smoothstep(44.,farFog,dst)*.94);
 float inside=abysszone*smoothstep(1144.,1164.,p.y)*(1.-smoothstep(1692.,1712.,p.y));
 vec3 floorTone=mix(vec3(.04,.13,.24),vec3(.03,.20,.28),banks);
 float aquaLine=1.-smoothstep(.08,.24,abs(abs(p.x)-23.0));
 float glow=pow(max(0.,cos(p.y*.29)),4.)*exp(-abs(p.x)*.13);
 floorTone+=vec3(.02,.08,.14)*banks+.30*vec3(.30,.96,.94)*glow+vec3(.28,.88,.95)*aquaLine;
 floorTone=mix(floorTone,col,ice*.76);
 col=mix(col,floorTone*(1.-.65*sh),inside);
 }
 if(skyzone>.5){
 vec2 st=floor(p*.32);
 float tile=mod(st.x+st.y,2.);
 float goldTrim=1.-smoothstep(.12,.28,abs(abs(p.x)-14.0));
 vec3 marbleFloor=mix(vec3(.96,.93,.88),vec3(.88,.84,.94),tile)+vec3(.98,.80,.26)*goldTrim*.72;
 vec3 skyIce=mix(vec3(.42,.88,1.),vec3(.96,.99,1.),banks+.35*fres);
 vec3 outerSky=mix(marbleFloor,skyIce,ice*.80);
 outerSky=mix(outerSky,vec3(.82,.76,.92),deep*.65);
 col=mix(outerSky*(1.-.45*sh),haze,smoothstep(48.,farFog,dst)*.92);
 float inside=skyzone*smoothstep(1276.,1296.,p.y)*(1.-smoothstep(1872.,1892.,p.y));
 vec3 floorTone=mix(vec3(.16,.13,.26),vec3(.22,.16,.32),banks);
 float goldLine=1.-smoothstep(.08,.24,abs(abs(p.x)-23.0));
 float glow=pow(max(0.,cos(p.y*.27)),4.)*exp(-abs(p.x)*.13);
 floorTone+=vec3(.06,.05,.10)*banks+.30*vec3(1.,.86,.35)*glow+vec3(.98,.78,.24)*goldLine;
 floorTone=mix(floorTone,col,ice*.76);
 col=mix(col,floorTone*(1.-.65*sh),inside);
 }
 if(stageStyle>10.5&&stageStyle<11.5){
  float stripe=step(.5,fract((p.y+p.x)*.25));
  vec3 edgeCol=mix(vec3(.12,.92,1.),vec3(1.,.74,.16),stripe);
  col=mix(col,edgeCol,cliffEdge*.92);
 }else if(stageStyle>11.5&&stageStyle<12.5){
  // Stage 12 回転寿司: 檜カウンター木目＋銀コンベア帯＋わさび氷＋朱漆エッジ
  float slat=smoothstep(.82,.95,abs(sin(p.y*1.25)));
  vec3 hinoki=mix(vec3(.86,.69,.46),vec3(.76,.58,.36),banks)+.05*slat;
  float beltTrack=smoothstep(.75,.95,cos(p.x*.52));
  vec3 belt=mix(hinoki,vec3(.52,.58,.64)+.14*slat,beltTrack*.48);
  vec3 wasabi=mix(vec3(.32,.86,.44),vec3(.74,1.,.58),banks);
  vec3 deck=mix(belt,wasabi,ice*.82);
  deck=mix(deck,vec3(.96,.72,.66),deep*.72);
  col=mix(deck*(1.-.55*sh),haze,smoothstep(44.,farFog,dst)*.94);
  float stripe=step(.5,fract((p.y+p.x)*.26));
  col=mix(col,mix(vec3(.92,.20,.16),vec3(1.,.86,.42),stripe),cliffEdge*.94);
 }else if(stageStyle>12.5&&stageStyle<13.5){
  // Stage 13 溶岩マグマ渓谷: 黒曜石デッキ＋溶岩オレンジ警告エッジ
  vec3 obsidian=mix(vec3(.14,.10,.13),vec3(.24,.15,.14),banks)+.14*vec3(1.,.36,.08)*pow(max(0.,a.b),3.);
  vec3 deck=mix(obsidian,mix(vec3(.98,.48,.12),vec3(1.,.88,.34),banks),ice*.75);
  col=mix(deck*(1.-.6*sh),haze,smoothstep(40.,farFog,dst)*.95);
  float pulse=.65+.35*sin(p.y*.35);
  col=mix(col,mix(vec3(1.,.24,.04),vec3(1.,.82,.18),pulse),cliffEdge*.96);
 }else if(stageStyle>13.5&&stageStyle<14.5){
  // Stage 14 サイバー電脳高速: 暗黒グリッド＋ネオンシアン＆マゼンタライン
  float gx=1.-smoothstep(.04,.11,abs(fract(p.x*.25)-.5));
  float gz=1.-smoothstep(.04,.11,abs(fract(p.y*.14)-.5));
  vec3 gridDeck=vec3(.05,.07,.16)+vec3(.06,.78,.96)*gx*.45+vec3(.96,.18,.78)*gz*.38;
  gridDeck=mix(gridDeck,vec3(.22,.96,1.),ice*.72);
  col=mix(gridDeck*(1.-.52*sh),haze,smoothstep(42.,farFog,dst)*.95);
  float stripe=step(.5,fract((p.y-p.x)*.28));
  col=mix(col,mix(vec3(1.,.16,.78),vec3(.16,.98,1.),stripe),cliffEdge*.95);
 }else if(stageStyle>14.5&&stageStyle<15.5){
  // Stage 15 銀河鉄道: 星屑クリスタル軌道＋黄金レール＋星光エッジ
  float railLine=1.-smoothstep(.04,.13,abs(fract(p.x*.22)-.5));
  vec3 starDeck=mix(vec3(.08,.09,.24),vec3(.18,.12,.34),banks)+vec3(1.,.84,.36)*railLine*.52+spark*.8;
  starDeck=mix(starDeck,vec3(.48,.92,1.),ice*.78);
  col=mix(starDeck*(1.-.52*sh),haze,smoothstep(42.,farFog,dst)*.95);
  float stripe=step(.5,fract((p.y+p.x)*.22));
  col=mix(col,mix(vec3(1.,.84,.30),vec3(.45,.94,1.),stripe),cliffEdge*.95);
 }else if(stageStyle>15.5&&stageStyle<16.5){
  // Stage 16 首都高あべこべ逆走ハイウェイ: 夜の高速アスファルト＋5車線白破線＋黄色路側帯＋加速レーン
  vec3 asphalt=mix(vec3(.11,.13,.17),vec3(.17,.19,.24),banks)+.04*(a.r-.5);
  float dash=step(.42,fract(p.y*.065));
  float laneSep=max(
   max(1.-smoothstep(.16,.30,abs(abs(p.x)-5.5)),1.-smoothstep(.16,.30,abs(abs(p.x)-16.5))),
   1.-smoothstep(.18,.32,abs(abs(p.x)-27.5))
  );
  float yellowSide=1.-smoothstep(.22,.40,abs(abs(p.x)-29.5));
  asphalt=mix(asphalt,vec3(.92,.95,1.),laneSep*dash*.82);
  asphalt=mix(asphalt,vec3(1.,.78,.16),yellowSide*.92);
  vec3 boostLane=mix(vec3(.08,.56,.88),vec3(.45,.95,1.),banks);
  asphalt=mix(asphalt,boostLane,ice*.72);
  asphalt=mix(asphalt,vec3(.24,.18,.14),deep*.65);
  col=mix(asphalt*(1.-.55*sh),haze,smoothstep(44.,farFog,dst)*.94);
  float stripe=step(.5,fract((p.y+p.x)*.25));
  col=mix(col,mix(vec3(1.,.78,.12),vec3(.15,.15,.18),stripe),cliffEdge*.94);
 }else if(stageStyle>16.5&&stageStyle<17.5){
  // Stage 17 放課後のワックス校舎: 夕陽が差し込む木製フローリング廊下＋ピカピカワックス帯＋体操マット
  float plank=smoothstep(.88,.98,abs(sin(p.x*4.2)));
  float joint=smoothstep(.94,.99,abs(sin(p.y*.65+floor(p.x*1.34)*1.7)));
  vec3 woodFloor=mix(vec3(.76,.53,.30),vec3(.88,.66,.40),banks)-.08*plank-.06*joint;
  // 窓から斜めに差し込む放課後の夕陽ビーム！
  float sunBar=smoothstep(.25,.85,sin(p.y*.16+p.x*.05))*smoothstep(-10.,28.,p.x);
  woodFloor+=vec3(.24,.15,.04)*sunBar;
  vec3 waxShine=mix(vec3(.98,.86,.52),vec3(1.,.98,.86),banks+.35*fres);
  vec3 deck=mix(woodFloor,waxShine,ice*.80);
  deck=mix(deck,vec3(.20,.52,.36),deep*.78); // 体育館の緑マット減速帯
  col=mix(deck*(1.-.50*sh),haze,smoothstep(48.,farFog,dst)*.92);
  float stripe=step(.5,fract((p.y+p.x)*.25));
  col=mix(col,mix(vec3(.96,.72,.14),vec3(.32,.18,.08),stripe),cliffEdge*.92);
 }else if(stageStyle>17.5&&stageStyle<18.5){
  // Stage 18 どきどき巨大スーパーマーケット: 明るいチェッカータイル床＋特売赤黄ライン＋冷蔵ワックス帯
  vec2 tile=floor(p*.38);
  float checker=mod(tile.x+tile.y,2.);
  vec3 tileCol=mix(vec3(.94,.95,.92),vec3(.84,.90,.88),checker);
  float aisleGuide=1.-smoothstep(.16,.32,abs(abs(p.x)-11.0));
  tileCol=mix(tileCol,vec3(.94,.24,.22),aisleGuide*.68);
  vec3 freezerIce=mix(vec3(.42,.90,1.),vec3(.88,.99,1.),banks+.3*fres);
  vec3 deck=mix(tileCol,freezerIce,ice*.78);
  deck=mix(deck,vec3(.92,.64,.24),deep*.72); // 段ボール＆特売カーペット
  col=mix(deck*(1.-.46*sh),haze,smoothstep(48.,farFog,dst)*.90);
  float stripe=step(.5,fract((p.y+p.x)*.28));
  col=mix(col,mix(vec3(.96,.22,.20),vec3(1.,.86,.16),stripe),cliffEdge*.94);
 }else if(stageStyle>18.5&&stageStyle<19.5){
  // Stage 19 あべこべ大銭湯・スライダー: 昭和銭湯モザイク水色タイル＋檜すのこ帯＋石けん泡超加速床＋湯気縁
  vec2 mt=floor(p*.95);
  float mx=mod(mt.x+mt.y,2.);
  float grout=max(1.-smoothstep(.04,.11,abs(fract(p.x*.95)-.5)),1.-smoothstep(.04,.11,abs(fract(p.y*.95)-.5)));
  vec3 mosaic=mix(vec3(.68,.92,.95),vec3(.46,.82,.90),mx);
  mosaic=mix(mosaic,vec3(.92,.97,.98),grout*.45);
  float hinokiLane=1.-smoothstep(4.2,5.6,abs(abs(p.x)-15.0));
  float slat=smoothstep(.76,.94,abs(sin(p.y*2.4)));
  vec3 hinoki=mix(vec3(.88,.72,.48),vec3(.78,.60,.36),slat);
  vec3 bathFloor=mix(mosaic,hinoki,hinokiLane*.62);
  vec3 soapFoam=mix(vec3(.84,.98,1.),vec3(1.,.96,.99),banks+.35*fres);
  vec3 deck=mix(bathFloor,soapFoam,ice*.86);
  deck=mix(deck,vec3(.24,.64,.74),deep*.74); // 湯だまり減速
  col=mix(deck*(1.-.42*sh),haze,smoothstep(46.,farFog,dst)*.90);
  float stripe=step(.5,fract((p.y+p.x)*.28));
  col=mix(col,mix(vec3(1.,.84,.18),vec3(.12,.68,.88),stripe),cliffEdge*.94);
 }else if(stageStyle>19.5){
  // Stage 20 巨大キッチン・テーブル大脱走: 白大理石＆ブッチャーブロック天板＋オリーブオイル加速＋小麦粉減速＋赤ギンガム縁
  vec2 kt=floor(p*.34);
  float marbleCheck=mod(kt.x+kt.y,2.);
  vec3 marble=mix(vec3(.97,.95,.91),vec3(.90,.87,.82),marbleCheck)+.05*a.r;
  float woodBoard=1.-smoothstep(7.5,9.5,abs(p.x));
  float grainLine=smoothstep(.82,.96,abs(sin(p.x*3.6)));
  vec3 butcher=mix(vec3(.82,.61,.37),vec3(.74,.52,.30),banks)-.06*grainLine;
  vec3 counter=mix(marble,butcher,woodBoard*.72);
  // 赤ギンガムチェックのテーブルクロス縁帯
  float clothZone=smoothstep(23.5,25.5,abs(p.x));
  vec2 gc=floor(p*.72);
  vec3 gingham=mix(vec3(.98,.96,.94),vec3(.90,.22,.24),.5*(mod(gc.x,2.)+mod(gc.y,2.)));
  counter=mix(counter,gingham,clothZone*.85);
  vec3 oilSlick=mix(vec3(.96,.84,.28),vec3(1.,.96,.66),banks+.42*fres);
  vec3 deck=mix(counter,oilSlick,ice*.82);
  deck=mix(deck,vec3(.98,.97,.95),deep*.80); // こぼれた小麦粉（減速！）
  col=mix(deck*(1.-.46*sh),haze,smoothstep(48.,farFog,dst)*.90);
  float stripe=step(.5,fract((p.y+p.x)*.28));
  col=mix(col,mix(vec3(.94,.24,.20),vec3(1.,.94,.86),stripe),cliffEdge*.94);
 }
 if(uraMode>.5){
  col=mix(col,col*vec3(.78,.72,1.12)+vec3(.04,.01,.09),.32);
 }
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`
export function groundArt(T,lite,course,fog){
 const {ground,goal}=course
 const grain=frost(T,lite?256:512),mask=atlas(T,lite?2:Math.min(4,Math.floor(4096/(goal+56))),course)
 const hasVoid=Boolean(course.bridges?.length)
 const vmap=voidTex(T,course)
 const uniforms={amusement:{value:course.id===5?1:0},clocktower:{value:course.id===6?1:0},mirrorpalace:{value:course.id===7?1:0},ninjacastle:{value:course.id===8?1:0},abysszone:{value:course.id===9?1:0},skyzone:{value:course.id===10?1:0},stageStyle:{value:course.id>=11?course.id:0},hasVoid:{value:hasVoid?1:0},uraMode:{value:course.isUra?1:0},voidMap:{value:vmap},lengthM:{value:goal+56},night:{value:course.theme==="night"?1:0},atlas:{value:mask},grain:{value:grain},sled:{value:new T.Vector3()},haze:{value:new T.Color(fog)},farFog:{value:lite?255:302}}
 const material=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag})
 const group=new T.Group()
 for(let d=-20;d<(goal+36);d+=48){
  const len=Math.min(48,(goal+36)-d),g=new T.PlaneGeometry(104,len,104,len)
  const v=g.attributes.position
  for(let i=0;i<v.count;i++){
   const x=v.getX(i),z=d+len/2+v.getY(i)
   v.setXYZ(i,x,ground(z,Math.max(-42,Math.min(x,42))),-z)
  }
  g.computeVertexNormals()
  const normal=g.attributes.normal,vec=new T.Vector3()
  for(let i=0;i<v.count;i++){
   const x=v.getX(i),z=-v.getZ(i)
   if(z===d||z===d+len){
    vec.set(ground(z,x-.5)-ground(z,x+.5),1,ground(z+.5,x)-ground(z-.5,x)).normalize()
    normal.setXYZ(i,vec.x,vec.y,vec.z)
   }
  }
  const o=new T.Mesh(g,material);o.userData.mid=d+len/2;group.add(o)
 }
 return {group,update(v,pos){const d=pos?-pos.z:v.d,x=pos?pos.x:v.x
    uniforms.sled.value.set(x,d,Math.max(0,v.y-ground(v.d,v.x)))
    for(const o of group.children)o.visible=o.userData.mid>d-50&&o.userData.mid<d+uniforms.farFog.value+35
 },dispose(){mask.dispose();grain.dispose();vmap.dispose()}}
}
export function sky(T,night,brightIndoor=false){
 const sky=new T.Mesh(new T.SphereGeometry(360,36,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 D;void main(){D=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 D;
 void main(){
 vec3 d=normalize(D);
 float t=pow(clamp(d.y*1.95+.14,0.,1.),.62);
 vec3 c=${brightIndoor?'mix(vec3(.90,.96,.98),vec3(.52,.78,.94),t)':night?'mix(vec3(.23,.35,.73),vec3(.006,.009,.064),t)':'mix(vec3(1.,.51,.32),mix(vec3(.47,.24,.48),vec3(.071,.082,.29),smoothstep(.43,1.,t)),smoothstep(.23,.78,t))'};
 ${brightIndoor?'':'vec2 cell=floor(d.xy*290.);float star=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);c+=vec3(.46,.67,1.)*step(.995,star)*t*(1.-smoothstep(.08,.37,length(fract(d.xy*290.)-.5)));'}
 float glow=max(0.,dot(d,normalize(vec3(-.108,.158,-1.))));
 c+=${brightIndoor?"vec3(1.,.98,.92)*.22*pow(glow,12.)":night?"vec3(.54,.86,1.)*(.46*pow(glow,47.)+.53*pow(glow,560.)+smoothstep(.9993,.99945,glow))":"vec3(1.,.72,.42)*(.46*pow(glow,47.)+.53*pow(glow,560.)+smoothstep(.9993,.99945,glow))"};
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}))
 sky.renderOrder=-20;sky.frustumCulled=false
 return sky
}
