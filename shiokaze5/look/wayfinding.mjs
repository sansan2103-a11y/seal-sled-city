// Draw the whole Japanese line with the device's font. Direction arrows are
// separate geometry, so the openings stay readable even without a 2D context.
export function roadSign(T,gate,title,y,z,w,h){
 const canvas=globalThis.document?.createElement?.('canvas')
 if(!canvas?.getContext)return gate
 canvas.width=512
 canvas.height=Math.round(512*h/w)
 canvas.lang='ja'
 const ctx=canvas.getContext('2d')
 if(!ctx)return gate
 ctx.fillStyle='#102d42'
 ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.textAlign='center'
 ctx.textBaseline='middle'
 ctx.fillStyle='#fffaf0'
 ctx.font='bold '+Math.floor(.77*canvas.height)+'px "Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif'
 ctx.fillText(title,256,.53*canvas.height,483)
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshBasicMaterial({map:tex,toneMapped:false})
 mat.addEventListener('dispose',()=>tex.dispose())
 const sign=new T.Mesh(new T.PlaneGeometry(w,h),mat)
 sign.name=title
 sign.position.set(0,y,z)
 gate.add(sign)
 return gate
}
