// Lv.51〜100 専用のマスター3D外見システム（Tier 11〜20）
// ベースGLBシルエットに専用PBR仕上げ＋彫刻3Dオーナメント＋リアルタイム回転演出を追加し、disposeModel()で完全解放。

export const MASTER_TIERS = Object.freeze([
  // Tier 11 (Lv.51+)
  {
    tier: 11, name: 'クロックワーク', sledBase: 6, rocketBase: 8, slingBase: 8,
    primary: 0xd49b38, accent: 0x5c3a21, glow: 0xffd15c, metal: .55, rough: .32,
    flame: [0xd48018, 0xffd15c, 0xfff8d6],
    css: 'linear-gradient(135deg,#fff3cc,#d49b38)', badge: '⚙11', motif: 'gear'
  },
  // Tier 12 (Lv.56+)
  {
    tier: 12, name: 'クリスタルプリズム', sledBase: 5, rocketBase: 6, slingBase: 6,
    primary: 0x7ce6ff, accent: 0x3b66d4, glow: 0x56f5ee, metal: .42, rough: .18,
    flame: [0x2b6bff, 0x56f5ee, 0xe8ffff],
    css: 'linear-gradient(135deg,#e0fcff,#53b8f5)', badge: '💎12', motif: 'crystal'
  },
  // Tier 13 (Lv.61+)
  {
    tier: 13, name: '紅蓮シノビ', sledBase: 7, rocketBase: 7, slingBase: 7,
    primary: 0x261a24, accent: 0xd92e2e, glow: 0xffa630, metal: .48, rough: .34,
    flame: [0xb80f24, 0xff4526, 0xffe4b8],
    css: 'linear-gradient(135deg,#ff9a8b,#8a1c28)', badge: '⚔13', motif: 'ninja'
  },
  // Tier 14 (Lv.66+)
  {
    tier: 14, name: '深海アビス', sledBase: 8, rocketBase: 8, slingBase: 6,
    primary: 0x123e68, accent: 0x1ac4cf, glow: 0x4df5f0, metal: .38, rough: .26,
    flame: [0x0062d6, 0x2df5f0, 0xe6ffff],
    css: 'linear-gradient(135deg,#7ef7f2,#104272)', badge: '🌊14', motif: 'abyss'
  },
  // Tier 15 (Lv.71+)
  {
    tier: 15, name: '天空セラフィム', sledBase: 9, rocketBase: 9, slingBase: 10,
    primary: 0xfff4de, accent: 0xffc83d, glow: 0xffe96e, metal: .45, rough: .24,
    flame: [0xf59f00, 0xffe96e, 0xffffff],
    css: 'linear-gradient(135deg,#fffbe6,#f5b935)', badge: '🪽15', motif: 'wings'
  },
  // Tier 16 (Lv.76+)
  {
    tier: 16, name: '桜吹雪・雅', sledBase: 8, rocketBase: 7, slingBase: 9,
    primary: 0xffb3cd, accent: 0xd9487b, glow: 0xffd6e6, metal: .32, rough: .28,
    flame: [0xd9387b, 0xff8fbd, 0xfff0f7],
    css: 'linear-gradient(135deg,#ffe6f0,#f26d9b)', badge: '🌸16', motif: 'sakura'
  },
  // Tier 17 (Lv.81+)
  {
    tier: 17, name: 'オーロラノヴァ', sledBase: 9, rocketBase: 9, slingBase: 8,
    primary: 0x26c4a0, accent: 0x7a4be8, glow: 0x6dffde, metal: .52, rough: .22,
    flame: [0x7a3ee8, 0x4dffda, 0xf0fffc],
    css: 'linear-gradient(135deg,#6dffde,#7a4be8)', badge: '✨17', motif: 'halo'
  },
  // Tier 18 (Lv.86+)
  {
    tier: 18, name: 'メテオブレイズ', sledBase: 7, rocketBase: 10, slingBase: 7,
    primary: 0x29202a, accent: 0xff5722, glow: 0xffb830, metal: .58, rough: .3,
    flame: [0xc92a1d, 0xff8811, 0xfff4c2],
    css: 'linear-gradient(135deg,#ffb830,#c62828)', badge: '☄18', motif: 'delta'
  },
  // Tier 19 (Lv.91+)
  {
    tier: 19, name: 'ギャラクシー', sledBase: 10, rocketBase: 10, slingBase: 10,
    primary: 0x22265c, accent: 0x9b66f5, glow: 0xffe066, metal: .56, rough: .22,
    flame: [0x6438e0, 0xd47eff, 0xfff5b8],
    css: 'linear-gradient(135deg,#9b66f5,#1c2159)', badge: '🌌19', motif: 'orbit'
  },
  // Tier 20 (Lv.96〜100)
  {
    tier: 20, name: 'ロイヤルエンペラー', sledBase: 10, rocketBase: 10, slingBase: 10,
    primary: 0xfffaf0, accent: 0xffc82e, glow: 0x66f8ff, metal: .65, rough: .18,
    flame: [0x3ee8ff, 0xffd43b, 0xffffff],
    css: 'linear-gradient(135deg,#fff9db,#ffd43b,#56f0e8)', badge: '👑20', motif: 'crown'
  }
])

export function masterSpec(tier) {
  const t = Math.floor(Number(tier) || 1)
  return t >= 11 && t <= 20 ? MASTER_TIERS[t - 11] : null
}

export function baseModelTier(cat, tier) {
  const sp = masterSpec(tier)
  if (!sp) return Math.max(1, Math.min(10, Math.floor(Number(tier) || 1)))
  return cat === 'sled' ? sp.sledBase : cat === 'rocket' ? sp.rocketBase : sp.slingBase
}

function recolorGroup(T, root, spec) {
  const primaryCol = new T.Color(spec.primary)
  const accentCol = new T.Color(spec.accent)
  const glowCol = new T.Color(spec.glow)
  const originals = new Set()
  let idx = 0
  root.traverse((o) => {
    if (!o.isMesh || !o.material) return
    const mats = Array.isArray(o.material) ? o.material : [o.material]
    const next = mats.map((m) => {
      originals.add(m)
      const c = m.clone()
      if (c.color) {
        const target = idx % 3 === 0 ? primaryCol : idx % 3 === 1 ? accentCol : glowCol
        c.color.lerp(target, idx % 3 === 2 ? .55 : .78)
      }
      if ('metalness' in c) c.metalness = Math.max(c.metalness ?? 0, spec.metal)
      if ('roughness' in c) c.roughness = Math.min(c.roughness ?? .8, spec.rough)
      if ('emissive' in c) {
        c.emissive = glowCol.clone()
        c.emissiveIntensity = idx % 3 === 2 ? .55 : .14
      }
      idx++
      return c
    })
    o.material = Array.isArray(o.material) ? next : next[0]
  })
  originals.forEach((m) => m.dispose?.())
}

export function decorateSled(T, sledRoot, tier) {
  const spec = masterSpec(tier)
  if (!spec) return () => {}
  recolorGroup(T, sledRoot, spec)

  const orn = new T.Group()
  orn.name = 'MasterSledOrnament'
  const matMetal = new T.MeshStandardMaterial({ color: spec.accent, metalness: spec.metal, roughness: spec.rough, emissive: spec.glow, emissiveIntensity: .18 })
  const matGlow = new T.MeshStandardMaterial({ color: spec.glow, metalness: .2, roughness: .22, emissive: spec.glow, emissiveIntensity: 1.15 })
  const anims = []

  if (spec.motif === 'gear' || spec.motif === 'ninja') {
    const wheelGeo = new T.TorusGeometry(.28, .055, 8, spec.motif === 'ninja' ? 4 : 10)
    for (const s of [-1, 1]) {
      const w = new T.Mesh(wheelGeo, matGlow)
      w.position.set(s * 1.12, .36, .62)
      w.rotation.y = Math.PI / 2
      orn.add(w)
      anims.push((t) => { w.rotation.x = t * 3.8 * s })
    }
    const finGeo = new T.BoxGeometry(.08, .55, 1.05)
    for (const s of [-1, 1]) {
      const f = new T.Mesh(finGeo, matMetal)
      f.position.set(s * .95, .64, 1.05)
      f.rotation.set(.35, 0, -s * .35)
      orn.add(f)
    }
  } else if (spec.motif === 'crystal' || spec.motif === 'abyss') {
    const gemGeo = new T.OctahedronGeometry(.26)
    for (const s of [-1, 1]) {
      const g = new T.Mesh(gemGeo, matGlow)
      g.position.set(s * 1.18, .58, .35)
      g.scale.set(.7, 1.5, .7)
      g.rotation.z = -s * .45
      orn.add(g)
      anims.push((t) => { g.rotation.y = t * 2.4 * s; g.position.y = .58 + Math.sin(t * 3.2 + s) * .06 })
    }
    const ridge = new T.Mesh(new T.BoxGeometry(1.7, .09, .42), matMetal)
    ridge.position.set(0, .54, 1.32)
    orn.add(ridge)
  } else if (spec.motif === 'wings' || spec.motif === 'delta' || spec.motif === 'crown') {
    const wingGeo = new T.BoxGeometry(1.05, .08, .52)
    for (const s of [-1, 1]) {
      const w1 = new T.Mesh(wingGeo, matMetal)
      w1.position.set(s * 1.28, .56, .75)
      w1.rotation.set(.1, s * .25, s * .24)
      orn.add(w1)
      const w2 = new T.Mesh(wingGeo, matGlow)
      w2.position.set(s * 1.48, .74, .98)
      w2.scale.set(.78, .85, .72)
      w2.rotation.set(.14, s * .32, s * .42)
      orn.add(w2)
    }
    if (spec.motif === 'crown') {
      const halo = new T.Mesh(new T.TorusGeometry(.55, .048, 8, 28), matGlow)
      halo.position.set(0, 1.62, .42)
      halo.rotation.x = Math.PI / 2 - .22
      orn.add(halo)
      anims.push((t) => { halo.rotation.z = t * 1.6; halo.position.y = 1.62 + Math.sin(t * 2.6) * .05 })
    }
  } else {
    // sakura / halo / orbit
    const ring = new T.Mesh(new T.TorusGeometry(.78, .052, 8, 28), matGlow)
    ring.position.set(0, .86, 1.42)
    orn.add(ring)
    const orbGeo = new T.OctahedronGeometry(.15)
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2
      const dot = new T.Mesh(orbGeo, matMetal)
      dot.position.set(Math.cos(a) * .78, Math.sin(a) * .78, 0)
      ring.add(dot)
    }
    anims.push((t) => { ring.rotation.z = t * 1.8 })
  }

  sledRoot.add(orn)
  return (time) => { for (const fn of anims) fn(time) }
}

export function decorateRocket(T, jetsRoot, nozzles, tier) {
  const spec = masterSpec(tier)
  if (!spec) return () => {}
  recolorGroup(T, jetsRoot, spec)
  const ringGeo = new T.TorusGeometry(.24, .038, 8, 20)
  const matGlow = new T.MeshStandardMaterial({ color: spec.glow, metalness: .3, roughness: .2, emissive: spec.glow, emissiveIntensity: 1.25 })
  const rings = []
  for (const n of nozzles) {
    const r = new T.Mesh(ringGeo, matGlow)
    r.position.set(0, 0, .28)
    n.add(r)
    rings.push(r)
  }
  return (time) => { for (const r of rings) r.rotation.z = time * 4.5 }
}

export function decorateSling(T, slingRoot, anchors, tier) {
  const spec = masterSpec(tier)
  if (!spec) return null
  recolorGroup(T, slingRoot, spec)
  const capGeo = new T.OctahedronGeometry(.24)
  const matGlow = new T.MeshStandardMaterial({ color: spec.glow, metalness: .35, roughness: .2, emissive: spec.glow, emissiveIntensity: 1.2 })
  for (const a of anchors) {
    if (!a) continue
    const gem = new T.Mesh(capGeo, matGlow)
    gem.position.set(0, .38, 0)
    a.add(gem)
  }
  return spec.glow
}
