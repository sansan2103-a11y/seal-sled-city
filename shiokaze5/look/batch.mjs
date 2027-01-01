// Merge a static local subassembly into a single vertex-colored mesh.
export function combine(T,root){
 const positions=[],normals=[],colors=[],indices=[],p=new T.Vector3(),normal=new T.Matrix3()
 const assets=new Set()
 for(const m of root.children){
  if(!m.isMesh)throw Error('Non-static group')
  const g=m.geometry,a=g.attributes,n=a.position.count,base=positions.length/3
  m.updateMatrix();normal.getNormalMatrix(m.matrix)
  const c=m.material.color.clone().add(m.material.emissive.clone().multiplyScalar(m.material.emissiveIntensity*.55))
  for(let j=0;j<n;j++){
   p.fromBufferAttribute(a.position,j).applyMatrix4(m.matrix)
   positions.push(p.x,p.y,p.z)
   p.fromBufferAttribute(a.normal,j).applyMatrix3(normal).normalize()
   normals.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b)
  }
  for(let j=0;j<(g.index?.count??n);j++)indices.push(base+(g.index?g.index.getX(j):j))
  assets.add(g);assets.add(m.material)
 }
 const geo=new T.BufferGeometry()
 for(const [name,array] of Object.entries({position:positions,normal:normals,color:colors}))geo.setAttribute(name,new T.Float32BufferAttribute(array,3))
 geo.setIndex(indices)
 root.clear();root.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.62})))
 return assets
}
