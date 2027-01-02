// Paint starts exactly at the finish. A gate before the finish is still an obstacle.
export function finishLine(build,c){
 const b=build()
 const last=c.bridges.find(seg=>seg.d1===c.goal)
 const lanes=last?last.spans.map(([l,r,u=l,v=r])=>[u,v]):[[-c.EDGE,c.EDGE]]
 for(const [l,r] of lanes){
  const n=Math.max(2,2*Math.round((r-l)/4)),size=(r-l)/n
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){
   b.box((i+j)%2?0xfffdf4:0x112038,l+(i+.5)*size,.061,-(j+.5)*size,size,.026,size)
  }
 }
 const mesh=b.bake()
 mesh.name='finish-line'
 return mesh
}
