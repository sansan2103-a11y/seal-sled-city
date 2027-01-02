import {eat,mealSeconds} from '../look/bites.mjs'
import {gestures} from './touch.mjs'
import {craft,gear,food,favorite,level,need,names,boost,hearts} from '../engine/raise.mjs?v=26'
const art={
 fish:'<path fill="#118fb2" d="M15 21 2 12v24l13-9Q39 49 62 24 39-1 15 21"/><path fill="#c8f8f9" d="M17 25Q42 35 60 24 38 46 17 25"/><circle cx="48" cy="20" r="3" fill="#12395a"/><path d="M31 20l-7 5 9 2" fill="#ffb132"/>',
 feed:'<ellipse cx="32" cy="23" rx="27" ry="10" fill="#9b5233"/><g fill="#e79b42"><circle cx="19" cy="17" r="6"/><circle cx="38" cy="12" r="6"/><circle cx="49" cy="19" r="5"/><circle cx="29" cy="19" r="7"/></g><path fill="#f16545" d="M4 21Q32 29 60 21L53 38Q32 45 11 38Z"/><path d="M6 25Q32 33 58 25" fill="none" stroke="#fff5d7" stroke-width="4"/>',
 snack:'<path d="M13 23h38l-5 19Q32 47 18 42Z" fill="#e64665"/><path d="M22 27l2 12m8-12v13m10-13-2 12" fill="none" stroke="#ffde99" stroke-width="3"/><ellipse cx="32" cy="23" rx="21" ry="7" fill="#ffb52b"/><path d="M12 22q-1-8 9-8 0-6 11-6t11 6q10 0 9 8-19 7-40 0" fill="#fff5dc" stroke="#e4cc9d"/><circle cx="32" cy="10" r="7" fill="#e82850"/><path d="M32 5q4-7 10-3-2 4-10 3Q24 6 22 1q6-2 10 4" fill="#209c74"/>'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 64 48">'+art[k]+'</svg>'
const num=v=>v.toLocaleString('ja-JP')
const pct=v=>Number((100*v).toFixed(2))+'%'
const bar=v=>'<i class="cr-track"><i style="width:'+Math.min(100,Math.max(0,100*v))+'%"></i></i>'
export function installCare(home,hooks){
 const link=document.createElement('link')
 link.href=new URL('./care.css?v=13',import.meta.url).href;link.rel='stylesheet';document.head.append(link)
 const btn=document.createElement('button')
 btn.id='cr-open';btn.type='button';btn.innerHTML='<b>♥</b> おせわ';home.append(btn)
 const d=document.createElement('dialog')
 d.id='cr-room';d.setAttribute('aria-label','相棒のおせわと装備の工房')
 d.innerHTML=`<div class="cr-info"></div><button class="cr-close" aria-label="ホームに戻る">×</button>
 <button class="cr-pet" aria-label="頭をなでる"></button><div class="cr-fx" aria-hidden="true"></div>
 <div class="cr-sheet"><div class="cr-note" role="status"></div>
 <div class="cr-tabs"><button data-page="0">おせわ</button><button data-page="1">装備の工房</button></div>
 <div class="cr-body"></div></div>`
 home.append(d)
 const $=q=>d.querySelector(q),body=$('.cr-body'),pet=$('.cr-pet'),note=$('.cr-note'),fx=$('.cr-fx')
 let page=0,busy=false,motion=null
 const gesture=gestures()
 function draw(){
  const {book:b,id}=hooks.current(),p=b.care[id],l=level(p),h=hearts(p),x=boost(b,id)
  const left=need(l+1)-p.xp
  $('.cr-info').innerHTML=`<div><b>${names[id]}</b><em>Lv.${l}</em><span aria-label="なかよし ${h}段階">${'♥'.repeat(h)}${'♡'.repeat(5-h)}</span></div>
  ${bar(l===100?1:1-left/(need(l+1)-need(l)))}<small>${l===100?'Lv.MAX':'次のLvまで '+left+' EXP'}　なかよし ${num(p.heart)}${h<5?' / '+[10,45,120,260,500][h]:''}</small>`
  for(const tab of d.querySelectorAll('[data-page]'))tab.setAttribute('aria-pressed',String(+tab.dataset.page===page))
  if(!page){
   body.innerHTML=`<div class="cr-food">${Object.entries(food).map(([k,f])=>`<button data-act="${k}" ${(!p.meal||k==='fish'&&b.coins<10||k==='snack'&&!b.care.snacks)?'disabled':''}>
   ${favorite(id)===k?'<em>大好物</em>':''}${icon(k)}<b>${f.name}</b><small>${k==='feed'?'無料':k==='fish'?'10 消費':'残り '+b.care.snacks+'個'}</small></button>`).join('')}</div>
   <div class="cr-line"><button data-act="pet">♥ なでる</button><span>おさかな　${num(b.coins)}</span></div>
   <p>${p.meal?'どれかひとつ選んでね':'おなかいっぱい！ 150m滑ると次のごはん'}<br>おやつはコースで拾おう。出ない時もあるよ</p>`
  }else{
   body.innerHTML=Object.keys(gear).map(k=>{
    const g=craft(b,k)
    return `<div class="cr-gear"><div><b>${g.name}　熟練 ${g.rank}</b><span>${g.stat} ${g.rate>0?'+':''}${Number((g.rank*g.rate).toFixed(2))}%</span></div>
    ${bar(g.goal?g.now/g.goal:1)}<small>${g.rank===10?'最高ランク':`次は装備Lv.${g.lv} ＋ ${g.desc}　${num(g.now)}/${num(g.goal)}${g.unit}`}</small></div>`
   }).join('')+`<div class="cr-line"><button data-act="toggle">追加効果 ${b.care.enabled?'ON':'OFF'}</button><span>相棒込みの合計</span></div>
   <p>初速 +${pct(x.launch)}　抵抗 −${pct(x.drag)}　推進 +${pct(x.push)}<br>相棒のLvで抵抗が減り、なかよしで推進UP</p>`
  }
 }
 function tip(){note.textContent=page?'装備の熟練度は2匹で共有':(hooks.current().book.care[hooks.current().id].pet?'頭を指でなでてみよう':'もっとなでてもいいよ！')}
 function eating(){return motion&&Object.hasOwn(food,motion.k)&&performance.now()-motion.time<mealSeconds*1000}
 function react(k){
  motion={k,time:performance.now()};hooks.sound()
  if(k!=='pet'){fx.innerHTML='';return}
  fx.dataset.kind=k
  fx.innerHTML='<strong>♥</strong>'
  if(fx.animate&&!hooks.calm?.()&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
   fx.animate([{transform:'translateY(0) scale(.4)'},{transform:'translateY(-54px) scale(1.15)'},{transform:'translateY(-79px)',opacity:0}],{duration:820})
  const token=motion;setTimeout(()=>{if(token===motion)fx.innerHTML=''},820)
 }
 async function act(k){
  if(busy||!d.open||eating())return
  if(gesture.resting(performance.now())&&k!=='toggle'){note.textContent='ちょっと休憩中…';return}
  const {book:b,id}=hooks.current(),old=b.care[id]
  if(k==='pet'&&!old.pet){react(k);note.textContent=id==='pup'?'きゅう〜♪':'にこにこ、すりすり…';return}
  busy=true
  try{
   await hooks.commit(k)
   const {book:n}=hooks.current(),p=n.care[id]
   draw()
   if(k==='toggle'){note.textContent=n.care.enabled?'追加効果を使うよ':'いつもの性能で滑るよ';return}
   react(k)
   const line=k==='pet'?'すりすり…':({feed:'もぐ、もぐ、もぐ♪',fish:'ぱくっ、ごっくん！',snack:'あま〜い！'})[k]+(k===favorite(id)?' ♥':'')
   note.textContent=line+'　♥ +'+(p.heart-old.heart)+(level(p)>level(old)?'　Lv UP！':'　EXP +'+(p.xp-old.xp))
  }catch{note.textContent='保存できませんでした。冒険の書を確認してね'}
  finally{busy=false}
 }
 btn.onclick=()=>{if(hooks.allowed()&&!d.open){page=0;draw();tip();d.showModal()}}
 $('.cr-close').onclick=()=>{if(!busy)d.close()}
 d.oncancel=e=>{if(busy)e.preventDefault()}
 d.onclose=()=>{motion=null;gesture.reset();fx.innerHTML=''}
 d.addEventListener('click',e=>{
  const el=e.target.closest('button')
  if(!el||busy||el.disabled)return
  if(el.dataset.page!=null){page=+el.dataset.page;draw();tip()}
  if(el.dataset.act)act(el.dataset.act)
 })
 function respond(k){
  if(!k||busy||!d.open||eating())return
  if(k==='pet'){act(k);return}
  motion={k,time:performance.now()};fx.innerHTML=''
  const smile=hooks.current().id==='smile'
  if(k==='poke'){note.textContent=smile?'きゅっ？':'ん？';return}
  note.textContent=smile?'やだやだ〜っ！':'ぶるぶるっ！ ちょっと待って〜'
  hooks.grumble?.()
  const token=motion
  setTimeout(()=>{if(d.open&&token===motion){motion=null;note.textContent='もう平気。やさしくなでてね'}},2800)
 }
 pet.onpointerdown=e=>{
  if(busy||eating()||!gesture.down(e.pointerId,e.clientX,e.clientY,performance.now()))return
  pet.setPointerCapture(e.pointerId)
 }
 pet.onpointermove=e=>respond(gesture.move(e.pointerId,e.clientX,e.clientY,performance.now()))
 pet.onpointerup=e=>respond(gesture.up(e.pointerId,e.clientX,e.clientY,performance.now()))
 pet.onpointercancel=pet.onlostpointercapture=e=>gesture.cancel(e.pointerId)
 pet.onclick=e=>{if(!e.detail&&e.pointerType==null)act('pet')}
 return {get open(){return d.open},get motion(){return motion}}
}
// Called AFTER the existing portrait pose is evaluated. No additional frame loop.
export function animateCare(view,motion,calm,now){
 const cam=view.camera,aspect=cam.aspect
 const dist=cam.position.length()
 cam.translateY(-.043*dist)
 if(aspect>.54)cam.translateZ(dist*(Math.min(aspect,1)/.54-1))
 if(!motion)return
 const t=(now-motion.time)/1000
 if(Object.hasOwn(food,motion.k))return eat(view,motion.k,t,calm)
 if(calm||t<0||t>1.45)return
 if(motion.k==='poke'||motion.k==='shake')return protest(view,t,motion.k==='shake')
 const k=motion.k==='pet',s=Math.sin(Math.PI*t/1.45)**2
 const get=n=>view.scene.getObjectByName(n)
 const smile=view.partner==='smile'
 for(const n of ['Head','Goggles']){
  const o=get(n)
  o.rotation.x+=s*(k?-.13:.12*Math.cos(t*17))
  o.rotation.z+=s*(k?.22*Math.sin(t*6):.055*Math.cos(t*8))
  o.position.y+=s*(smile?.02:.036)*Math.sin(t*14)
 }
 for(const [i,n] of ['FlipperL','FlipperR'].entries()){
  get(n).rotation.z+=s*(i?1:-1)*(smile?.68:.43)*(.8+.2*Math.sin(t*18))
  if(!smile)get(i?'EyeR':'EyeL').scale.y*=1-.9*s
 }
}

// The model moves in its own local space. Undo the root transform after drawing.
function protest(view,t,shake){
 const get=n=>view.scene.getObjectByName(n),head=get('Head')
 let root=head
 while(root.parent&&root.parent!==view.scene)root=root.parent
 const duration=shake?1.24:.32
 if(t>duration)return
 const a=t/duration,env=Math.sin(Math.PI*a)**.72
 const wave=shake?Math.sin(t*Math.PI*18)*env:0
 const sign=view.partner==='smile'?1:-1
 const x=root.position.x,z=root.rotation.z
 root.position.x=x+.044*wave
 root.rotation.z=z+.073*wave
 for(const n of ['Head','Goggles']){
  const part=get(n)
  part.rotation.y+=sign*env*(shake?.52:.13)+wave*.13
  part.rotation.x+=env*(shake?-.19:.12)
  part.rotation.z+=.066*wave
 }
 for(const [i,n] of ['FlipperL','FlipperR'].entries()){
  get(n).rotation.z+=(i?1:-1)*((shake?.71:.13)*env+.2*wave)
  if(view.partner==='pup')get(i?'EyeR':'EyeL').scale.y*=1-.94*env
 }
 return ()=>{root.position.x=x;root.rotation.z=z}
}
