// Synthesised PCM for both offline auditions and the real-time Web Audio mixer.
import {rng} from './surface.mjs'
export const sampleRate=32000
export function sample(key){
 const looping=['wind','edge','powder','engine'].includes(key)
 const duration=looping?3.2:({crossing:.55,launch:.43,land:.37,fish:.38,bell:1.25,goal:1.7,ignite:.65,ignitionThump:.32,trainClear:.67,underpass:.66,jump:.36,bump:.19,crash:.52,trainHit:.56,fall:.68,shatter:.42})[key]
 if(!duration)return null
 const data=new Float32Array(Math.round(sampleRate*duration)),rand=rng(1713+key.length)
 let low=0,mid=0
 for(let j=0;j<data.length;j++){
  const t=j/sampleRate,x=t/duration,raw=rand()*2-1,pi=Math.PI*2
  low+=(raw-low)*.023;mid+=(raw-mid)*.19
  const noisy=mid-low
  const tone=(a,b=0,s=0)=>Math.sin(pi*(a*(t-s)+.5*b*(t-s)*(t-s)))
  const plink=(hz,start=0,decay=6)=>t<start?0:Math.min(1,(t-start)*430)*Math.exp(-(t-start)*decay)*(tone(hz,0,start)+.21*tone(hz*2.008,0,start)+.072*tone(hz*3.42,0,start))
  let v=0
  switch(key){
   case 'wind': v=low*1.85+noisy*.085;break
   case 'edge': v=.31*noisy+.14*raw+.064*tone(1234)*low;break
   case 'powder':v=(mid*.74+raw*.06)*(.58+.28*tone(19)+.14*tone(39));break
   case 'engine':v=low*2+.33*mid+.11*tone(83)+.037*tone(178);break
   case 'crossing':v=.26*(plink(783.99)+plink(659,.17));break
   case 'bell':v=plink(1174.66,0,4)*.39+plink(1760,.056,4.2)*.23;break
   case 'fish':v=.34*(plink(880,0,15)+plink(1318.51,.068,14));break
   case 'goal':v=.32*(plink(587.33)+plink(739.99,.11)+plink(880,.22)+plink(1174.66,.37,3.1));break
   case 'underpass':case 'trainClear':v=.2*(plink(659.25)+plink(987.77,.12))+.39*low;break
   case 'launch':v=.43*tone(282,-871)*Math.exp(-12*t)+1.35*low*Math.sin(x*Math.PI);break
   case 'jump':v=(.93*mid+.06*tone(365,964))*Math.sin(Math.PI*x);break
   case 'ignite':v=(.23*tone(47,231)+low*2.1+mid*.41)*Math.sin(Math.PI*Math.sqrt(x));break
   // Fast attack with an audible upper harmonic on small phone speakers.
   case 'ignitionThump':v=(.48*tone(157,-289)+.23*tone(314,-578)+.98*noisy)*Math.min(1,t*120)*Math.exp(-12*t);break
   case 'land':case 'bump':v=(.37*tone(105,-248)+mid*.96)*Math.exp(-9*t);break
   case 'trainHit':case 'crash':v=(.53*tone(175,-255)+mid*1.04)*Math.exp(-7*t)+.19*plink(391,.045);break
   case 'fall':v=(.42*tone(640,-760)+.28*low)*Math.exp(-2.8*t);break
   case 'shatter':v=(.46*raw+.34*noisy+.28*plink(1980,0,18)+.24*plink(2760,.04,16))*Math.exp(-7.5*t);break
  }
  data[j]=Math.max(-1,Math.min(1,v))*Math.min(1,j/48,(data.length-1-j)/230)
 }
 return data
}
export function levels(v){
 const s=Math.min(1,v.v/38)
 const g=v.air?0:Math.min(1,s*1.4)
 return [.07*s+.18*s*s+(v.air?.055:0),v.surface==='ice'?g*.15:0,v.surface==='ice'?0:g*(v.surface==='deep'?.23:.084),v.burn>0?.29+.065*(v.boostFX||0):0]
}
export function mixer(context,output=context.destination){
 const root=context.createGain(),cache=new Map(),voices=new Set()
 root.gain.value=.68;root.connect(output)
 function play(key,loop=false,volume=1){
  if(!cache.has(key)){
   const samples=sample(key);if(!samples)return
   const b=context.createBuffer(1,samples.length,sampleRate);b.copyToChannel(samples,0);cache.set(key,b)
  }
  const a=context.createBufferSource(),gain=context.createGain()
  a.buffer=cache.get(key);a.loop=loop;a.connect(gain);gain.connect(root)
  gain.gain.value=loop?0:volume;a.onended=()=>{a.disconnect();gain.disconnect();voices.delete(a)}
  voices.add(a);a.start()
  return gain.gain
 }
 const channels=['wind','edge','powder','engine'].map(key=>play(key,true))
 function update(v){const g=levels(v);channels.forEach((a,i)=>a.setTargetAtTime(g[i],context.currentTime,.05))}
 return {update,signal:(k,power=0)=>{
   if(k==='ignite'&&power>0){
    // Blend the attack without turning up the entire mix.
    play(k,false,1-.12*power)
    play('ignitionThump',false,.58*power)
   }else if(!['wind','edge','powder','engine'].includes(k))play(k)
  },
  mute:b=>root.gain.setTargetAtTime(b?0:.68,context.currentTime,.015),
  stop(){channels.forEach(a=>a.setTargetAtTime(0,context.currentTime,.036))},
  dispose(){for(const v of voices)v.stop();root.disconnect();cache.clear()}}
}
