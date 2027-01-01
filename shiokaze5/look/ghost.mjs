// ゴーストアザラシ（半透明ホログラムの赤ちゃんアザラシ＋ソリ＋頭上ビーコンリング）
// 軽量プロシージャル3DでGLB再読込ゼロ・描画負荷極小。

export function makeGhostSeal(T) {
  const root = new T.Group()
  root.visible = false

  const bodyMat = new T.MeshStandardMaterial({
    color: 0x7ef8ff,
    emissive: 0x2de8ff,
    emissiveIntensity: 0.95,
    roughness: 0.25,
    transparent: true,
    opacity: 0.56,
    depthWrite: false
  })
  const sledMat = new T.MeshStandardMaterial({
    color: 0x38b6ff,
    emissive: 0x1a8cff,
    emissiveIntensity: 0.75,
    roughness: 0.3,
    transparent: true,
    opacity: 0.48,
    depthWrite: false
  })
  const haloMat = new T.MeshBasicMaterial({
    color: 0xb8ffff,
    transparent: true,
    opacity: 0.82,
    depthWrite: false
  })
  const eyeMat = new T.MeshBasicMaterial({
    color: 0x09314d,
    transparent: true,
    opacity: 0.75,
    depthWrite: false
  })

  const geos = []
  const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => {
    geos.push(geo)
    const m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.scale.set(sx, sy, sz)
    m.rotation.set(rx, ry, rz)
    m.renderOrder = 6
    root.add(m)
    return m
  }

  // 半透明ホログラムソリ本体
  add(new T.BoxGeometry(1.45, 0.22, 2.35), sledMat, 0, 0.22, 0.1)
  add(new T.BoxGeometry(0.16, 0.14, 2.55), haloMat, -0.68, 0.12, 0.1)
  add(new T.BoxGeometry(0.16, 0.14, 2.55), haloMat, 0.68, 0.12, 0.1)

  // まんまる赤ちゃんアザラシ（体・頭・ヒレ・耳目）
  add(new T.SphereGeometry(0.56, 14, 10), bodyMat, 0, 0.64, 0.08, 1.05, 0.88, 1.25)
  add(new T.SphereGeometry(0.42, 14, 10), bodyMat, 0, 1.06, -0.26, 1.04, 0.96, 0.98)
  add(new T.SphereGeometry(0.24, 10, 8), bodyMat, -0.58, 0.56, -0.05, 1.2, 0.42, 0.7, 0, 0, 0.25)
  add(new T.SphereGeometry(0.24, 10, 8), bodyMat, 0.58, 0.56, -0.05, 1.2, 0.42, 0.7, 0, 0, -0.25)
  add(new T.SphereGeometry(0.065, 8, 6), eyeMat, -0.15, 1.12, -0.62)
  add(new T.SphereGeometry(0.065, 8, 6), eyeMat, 0.15, 1.12, -0.62)

  // 遠くからも視認できる頭上ホログラムリング＆光柱
  const halo = add(new T.TorusGeometry(0.68, 0.055, 8, 24), haloMat, 0, 1.92, 0, 1, 1, 1, Math.PI / 2)
  add(new T.ConeGeometry(0.22, 0.52, 8), haloMat, 0, 2.48, 0, 1, 1, 1, Math.PI)

  function update(sample, time = 0) {
    if (!sample) { root.visible = false; return }
    root.visible = true
    const bob = Math.sin(time * 5.2) * 0.08
    root.position.set(sample.x, sample.y + bob, -sample.d)
    const lean = Math.max(-0.45, Math.min(0.45, -(sample.dx || 0) * 0.03))
    root.rotation.set(0, Math.atan2(-(sample.dx || 0), 24), lean)
    halo.rotation.z = time * 2.8
  }

  function hide() { root.visible = false }

  function dispose() {
    root.removeFromParent()
    for (const g of geos) g.dispose()
    bodyMat.dispose(); sledMat.dispose(); haloMat.dispose(); eyeMat.dispose()
  }

  return { node: root, update, hide, dispose }
}
