// Diagnostic only. One bounded in-memory buffer, no storage, network or per-frame DOM updates.
export function makeProbe(T,ground,capacity=1800) {
 const p=new T.Vector3(),data=new Array(capacity)
 let count=0,lastTick=0
 function sample(dt,r,v,node,camera,cssHeight) {
   camera.updateMatrixWorld()
   node.getWorldPosition(p)
   const gap=p.y-ground(p.z*-1,p.x)
   p.project(camera)
   const row={ms:dt*1000,ticks:r.tick-lastTick,rawD:r.d,d:v.d,x:v.x,y:v.y,
    rawGap:r.y-ground(r.d,r.x),gap,air:v.air?1:0,eyeY:camera.position.y,screenY:(1-p.y)*cssHeight/2}
   data[count++%capacity]=row;lastTick=r.tick
 }
 function rows(){return count<=capacity?data.slice(0,count):data.slice(count%capacity).concat(data.slice(0,count%capacity))}
 function csv(){const a=rows();return a.length?[Object.keys(a[0]).join(','),...a.map(r=>Object.values(r).join(','))].join('\n'):''}
 return {sample,rows,csv}
}
