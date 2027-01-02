// Dedicated 3D world & live dynamic gimmick renderers for:
//   Stage 24: 磁力工場・あべこべ磁石ブリッジ (pulsing Red/Blue coils + sliding shutter bridges + factory rotors)
//   Stage 25: 崩れる砂時計・ガラスの天空回廊 (cracking/falling amber glass + pulsing hourglass phase bridges + magenta mirror portals)
// Zero instructional text boards — pure visual form, color, directional arrows & exact checkerboard finish line!
import { coilPolarity, coilWarning, shutterSpan, phaseState } from '../engine/trick.mjs?v=28'

export function trickyHorizon(T, id) {
  const isMag = id === 24
  const tones = isMag
    ? [0x1c2642, 0x090d1a, 0x101726, 0xff8b3d]
    : [0x583270, 0x130d2e, 0x261542, 0xffdf80]
  return new T.Mesh(new T.SphereGeometry(360, 36, 18), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    uniforms: { palette: { value: tones.map(i => new T.Color(i)) }, isMag: { value: isMag ? 1 : 0 } },
    vertexShader: 'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 ray; uniform vec3 palette[4]; uniform int isMag;
    float hash(vec2 p){return fract(sin(dot(p,vec2(17.13,91.7)))*6143.27);}
    void main(){
      vec3 d=normalize(ray);
      float a=atan(d.x,-d.z);
      vec3 col=mix(palette[0],palette[1],smoothstep(-.06,.55,d.y));
      col=mix(col,palette[2],smoothstep(.0,.45,-d.y));
      vec2 p=vec2(a,d.y)*136.;
      col+=step(.976,hash(floor(p)))*(1.-smoothstep(.05,.32,length(fract(p)-.5)))*.78;
      if(isMag==1){
        float arc=exp(-18.*abs(d.y-.16-.06*sin(6.*a)))*(.5+.5*sin(24.*a));
        col+=mix(vec3(1.,.26,.22),vec3(.18,.68,1.),.5+.5*sin(3.*a))*arc*.36;
      }else{
        float band=exp(-12.*abs(d.y-.14-.05*cos(4.*a)));
        col+=vec3(.96,.72,.28)*band*.26;
      }
      float r=length(d-normalize(vec3(-.06,.11,-1.)));
      col+=palette[3]*.38*exp(-11.*r);
      if(isMag==0) col+=palette[3]*.55*(1.-smoothstep(.002,.006,abs(r-.095)));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  }))
}

export function trickyWorld(T, lite, c, reduced) {
  const isMag = Boolean(c.magnet)
  const group = new T.Group()
  const chunks = new Map(), colors = new Map()
  const dynList = [] // dynamic meshes updated every frame
  const rotors = []
  let active

  const y = d => c.grade(d), pt = (x, d, h = 0) => [x, y(d) + h, -d]
  function batch(d) {
    const i = Math.floor(d / 140)
    if (!chunks.has(i)) chunks.set(i, { p: [], v: [], d: i * 140 })
    active = chunks.get(i)
  }
  function tri(a, b, v, col, f = 1) {
    if (!colors.has(col)) colors.set(col, new T.Color(col))
    const { r, g, b: blue } = colors.get(col)
    active.p.push(...a, ...b, ...v)
    for (let j = 0; j < 3; j++) active.v.push(r * f, g * f, blue * f)
  }
  function quad(a, b, v, e, col, f = 1) { tri(a, b, v, col, f); tri(a, v, e, col, f) }
  function beam(x, h, d, w, t, l, col) {
    const p = (i, j, k) => [x + i * w / 2, h + j * t / 2, -d + k * l / 2]
    quad(p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1), col, .88)
    quad(p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1), col)
    quad(p(-1, -1, 1), p(1, -1, 1), p(1, -1, -1), p(-1, -1, -1), col, .4)
    for (const i of [-1, 1]) quad(p(i, -1, 1), p(i, -1, -1), p(i, 1, -1), p(i, 1, 1), col, i > 0 ? .5 : .74)
  }
  function cone(x, h, d, r, s, t, col, n = 8) {
    const p = (i, k) => [x + (k ? s : r) * Math.cos(i * Math.PI * 2 / n + .2), h + k * t, -d + (k ? s : r) * Math.sin(i * Math.PI * 2 / n + .2)]
    for (let i = 0; i < n; i++) quad(p(i, 0), p(i + 1, 0), p(i + 1, 1), p(i, 1), col, .64 + .24 * Math.cos(i * 6.28 / n - 2.1))
    if (s) for (let i = 0; i < n; i++) tri(p(i, 1), p(i + 1, 1), [x, h + t, -d], col)
  }
  function ring(x, h, d, r, t, col, n = 24) {
    const p = (i, j) => [x + (r + j * t) * Math.cos(i * 2 * Math.PI / n), h + (r + j * t) * Math.sin(i * 2 * Math.PI / n), -d]
    for (let i = 0; i < n; i++) quad(p(i, 0), p(i, 1), p(i + 1, 1), p(i + 1, 0), col)
  }

  // Palette per stage
  const deckCol = isMag ? 0x3b485e : 0x5de6c8
  const deckAlt = isMag ? 0x313c4f : 0x4ad4b8
  const trimCol = isMag ? 0xff9f2e : 0xffd85a
  const edgeCol = isMag ? 0x1e2636 : 0x176b62
  const centerGuide = isMag ? 0x72d8ff : 0xf4fffc

  // 1. Static decks from exact bridge spans
  function buildDeck(a, b, l, r, m, n) {
    const at = (d, u, h = 0) => { const k = (d - a) / (b - a); return pt((1 - u) * (l + (m - l) * k) + u * (r + (n - r) * k), d, h) }
    const num = Math.max(1, Math.ceil((b - a) / 4))
    for (let i = 0; i < num; i++) {
      const z = a + (b - a) * i / num, end = a + (b - a) * (i + 1) / num
      batch(z)
      const stripe = (u, v, color, h) => quad(at(z, u, h), at(z, v, h), at(end, v, h), at(end, u, h), color)
      quad(at(z, 0), at(z, 1), at(end, 1), at(end, 0), i % 2 ? deckAlt : deckCol)
      for (const f of [0, 1]) {
        const s = f === 0 ? 1 : -1
        stripe(f, f + s * .085, trimCol, .016)
        quad(at(z, f, 0), at(z, f, -1.6), at(end, f, -1.6), at(end, f, 0), edgeCol, f ? .75 : .92)
      }
      if (i % 3 === 0) stripe(.47, .53, centerGuide, .022)
    }
  }
  for (const seg of c.bridges) {
    for (const [l0, r0, l1 = l0, r1 = r0] of seg.spans) buildDeck(seg.d0, seg.d1, l0, r0, l1, r1)
  }

  // 2. Ice patches (subtle glossy cyan strips on static deck)
  for (const [ix, id, rx, rd] of (c.patches?.ice ?? [])) {
    batch(id)
    quad(pt(ix - rx * .6, id - rd * .7, .025), pt(ix + rx * .6, id - rd * .7, .025), pt(ix + rx * .6, id + rd * .7, .025), pt(ix - rx * .6, id + rd * .7, .025), 0x8ef5ff, .92)
  }

  // 3. Jump ramps (high-visibility crimson/gold ramps + guide chevron arrows)
  for (const [d, x, hw] of c.jumps) {
    batch(d)
    const w = hw * 2
    quad(pt(x - hw, d - 3.6, .03), pt(x + hw, d - 3.6, .03), pt(x + hw, d + 4.4, 1.35), pt(x - hw, d + 4.4, 1.35), 0xe63946)
    quad(pt(x - hw, d + 2.8, 1.05), pt(x + hw, d + 2.8, 1.05), pt(x + hw, d + 4.4, 1.42), pt(x - hw, d + 4.4, 1.42), 0xffd166)
    for (const s of [-1, 1]) {
      beam(x + s * (hw + .3), y(d) + 2.2, d + 4.2, .36, 4.4, .36, trimCol)
      cone(x + s * (hw + .3), y(d) + 4.4, d + 4.2, .7, 0, 1.4, 0xffe066, 6)
    }
    // Luminous chevron on approach
    tri(pt(x, d - 7.5, .04), pt(x - w * .34, d - 11.5, .04), pt(x + w * .34, d - 11.5, .04), 0xffe066)
  }

  // 4. Real finish line checkerboard at EXACT d = c.goal + ornamental arch (NO text boards!)
  {
    const gd = c.goal, gy = y(gd)
    batch(gd)
    // Actual black & white checkerboard painted right across the deck at d = goal!
    for (let row = 0; row < 3; row++) {
      const z0 = gd - 3.6 + row * 1.2, z1 = z0 + 1.2
      for (let col = -9; col < 9; col++) {
        quad(pt(col * 1.1, z0, .045), pt((col + 1) * 1.1, z0, .045), pt((col + 1) * 1.1, z1, .045), pt(col * 1.1, z1, .045), (row + col) % 2 === 0 ? 0xffffff : 0x151822)
      }
    }
    // Tall ornamental goal pillars + overhead checkered banner (zero lettering)
    for (const s of [-1, 1]) {
      cone(s * 11, gy - 2, gd, 1.4, .6, 15, edgeCol, 8)
      cone(s * 11, gy + 13, gd, .9, 0, 3.2, trimCol, 8)
    }
    beam(0, gy + 12.6, gd, 24, 1.2, 1.2, trimCol)
    for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) {
      beam((i - 7.5) * 1.3, gy + 10.6 + j * .85, gd - .7, 1.3, .85, .24, (i + j) % 2 ? 0xffffff : 0x151822)
    }
    ring(0, gy + 13, gd - .9, 2.2, .45, trimCol)
  }

  // 5. Stage-specific scenic landmarks (factory gantries & turbines for 24, giant golden hourglasses for 25)
  if (isMag) {
    for (let d = 140; d < c.goal - 120; d += lite ? 200 : 120) {
      batch(d)
      for (const s of [-1, 1]) {
        const lx = s * 42, ly = y(d)
        beam(lx, ly + 8, d, 3.2, 34, 3.2, 0x222c3f)
        beam(lx - s * 5, ly + 22, d, 11, 1.6, 2.4, 0x35455e)
        beam(lx - s * 9, ly + 20.5, d, 1.6, 1.2, 1.6, 0xff9f2e)
        ring(lx, ly + 16, d, 4.2, .55, d % 240 === 140 ? 0xff4757 : 0x2ed8ff, 16)
      }
      if (!lite && d % 240 === 140) {
        beam(0, y(d) + 24, d, 84, 1.6, 2.0, 0x232d40)
        for (const bx of [-22, 0, 22]) beam(bx, y(d) + 22.8, d, 4.2, .55, 1.2, 0xffb347)
      }
    }
    // Rotating giant industrial cooling fans in background
    if (!lite) {
      const bladeGeo = new T.BoxGeometry(16, 1.6, .6)
      const bladeMat = new T.MeshStandardMaterial({ color: 0x4b5c78, metalness: .55, roughness: .35 })
      const hubMat = new T.MeshStandardMaterial({ color: 0xff8f2e, emissive: 0xff7b1a, emissiveIntensity: .6 })
      const hubGeo = new T.CylinderGeometry(1.8, 1.8, 1.2, 12)
      for (let d = 320; d < c.goal - 200; d += 560) {
        const fan = new T.Group()
        for (let k = 0; k < 3; k++) {
          const m = new T.Mesh(bladeGeo, bladeMat)
          m.rotation.z = (k * Math.PI) / 3
          fan.add(m)
        }
        const hub = new T.Mesh(hubGeo, hubMat)
        hub.rotation.x = Math.PI / 2
        fan.add(hub)
        const s = (d / 560) % 2 === 0 ? 1 : -1
        fan.position.set(s * 44, y(d) + 12, -d)
        group.add(fan)
        rotors.push({ o: fan, d, speed: s * 1.1 })
      }
    }
  } else {
    // Stage 25: Giant Golden Hourglass Monuments + Stained-Glass Cathedral Pillars
    for (let d = 150; d < c.goal - 120; d += lite ? 220 : 130) {
      batch(d)
      for (const s of [-1, 1]) {
        const lx = s * 39, ly = y(d)
        // Giant Hourglass silhouette: top & bottom golden caps + twin amber glass cones + glowing sand stream!
        beam(lx, ly - 1, d, 9.5, 1.4, 9.5, 0xffd04a)
        beam(lx, ly + 23, d, 9.5, 1.4, 9.5, 0xffd04a)
        for (const ox of [-3.6, 3.6]) beam(lx + ox, ly + 11, d, .65, 23, .65, 0xd49c33)
        cone(lx, ly, d, 4.2, .5, 11.2, 0x38d8c2, 10)
        cone(lx, ly + 22.4, d, 4.2, .5, -11.2, 0xf2a93b, 10)
        beam(lx, ly + 7, d, .55, 12, .55, 0xfff0a0) // Falling sand beam
      }
      if (!lite && d % 260 === 150) {
        ring(0, y(d) + 15, d, 37, .7, 0xffd04a, 28)
      }
    }
    // Ornate Mirror Reversal Portals (purple start arch -> golden release ring!)
    for (const [mStart, mEnd] of c.glass.mirrors) {
      batch(mStart)
      const sy = y(mStart)
      for (const s of [-1, 1]) {
        cone(s * 12, sy - 2, mStart, 1.5, .4, 15, 0x8b2be2, 6)
        cone(s * 12, sy + 13, mStart, 1.2, 0, 3.2, 0xff4df0, 6)
      }
      ring(0, sy + 7.5, mStart, 11.5, 1.1, 0xd938ff, 24)
      ring(0, sy + 7.5, mStart - .8, 9.2, .45, 0xffa6ff, 24)

      batch(mEnd)
      const ey = y(mEnd)
      ring(0, ey + 7.5, mEnd, 11.5, 1.0, 0xffd43b, 24)
      ring(0, ey + 7.5, mEnd - .8, 9.4, .4, 0xfff7c2, 24)
    }
  }

  // Bake static vertex-colored chunks
  const staticMat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
  const staticMeshes = []
  for (const ch of chunks.values()) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(ch.p, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(ch.v, 3))
    const m = new T.Mesh(geo, staticMat)
    group.add(m)
    staticMeshes.push({ o: m, d: ch.d + 70 })
  }

  // 6. Live Dynamic Gimmick Meshes (exact sync with trick.mjs!)
  const dynAssets = []
  if (isMag) {
    // A. Giant Electromagnetic Coils (change color RED <-> BLUE dynamically on polarity flip!)
    const coilCoreGeo = new T.CylinderGeometry(2.6, 3.0, 14, 12)
    const coilRingGeo = new T.TorusGeometry(4.4, .55, 8, 22)
    const fieldBarGeo = new T.PlaneGeometry(24, 1)
    const copperMat = new T.MeshStandardMaterial({ color: 0xc97436, metalness: .6, roughness: .32 })
    const redMat = new T.MeshStandardMaterial({ color: 0xff3b3b, emissive: 0xff2222, emissiveIntensity: 1.15 })
    const blueMat = new T.MeshStandardMaterial({ color: 0x26b6ff, emissive: 0x1098ff, emissiveIntensity: 1.15 })
    const warnMat = new T.MeshStandardMaterial({ color: 0xfff07a, emissive: 0xffe033, emissiveIntensity: 1.5 })
    const fieldRedMat = new T.MeshBasicMaterial({ color: 0xff4040, transparent: true, opacity: .28, side: T.DoubleSide, depthWrite: false })
    const fieldBlueMat = new T.MeshBasicMaterial({ color: 0x26c6ff, transparent: true, opacity: .28, side: T.DoubleSide, depthWrite: false })
    dynAssets.push(coilCoreGeo, coilRingGeo, fieldBarGeo, copperMat, redMat, blueMat, warnMat, fieldRedMat, fieldBlueMat)

    for (const coil of c.magnet.coils) {
      const wrap = new T.Group()
      const core = new T.Mesh(coilCoreGeo, copperMat)
      core.position.y = 7
      wrap.add(core)
      const rings = []
      for (const ry of [3.2, 7.2, 11.2]) {
        const rm = new T.Mesh(coilRingGeo, redMat)
        rm.rotation.x = Math.PI / 2
        rm.position.y = ry
        wrap.add(rm)
        rings.push(rm)
      }
      const field = new T.Mesh(fieldBarGeo, fieldRedMat)
      field.rotation.x = -Math.PI / 2
      field.scale.set(1, coil.len * 1.65, 1)
      field.position.set(-coil.side * 15, .08, 0)
      wrap.add(field)
      wrap.position.set(coil.x, y(coil.d), -coil.d)
      group.add(wrap)
      dynList.push({ kind: 'coil', wrap, rings, field, coil, redMat, blueMat, warnMat, fieldRedMat, fieldBlueMat })
    }

    // B. Sliding Magnetic Shutter Bridges (exact sync with shutterSpan!)
    const deckMat = new T.MeshStandardMaterial({ color: 0x4b5c78, metalness: .35, roughness: .42 })
    const bumpMat = new T.MeshStandardMaterial({ color: 0xffaa22, emissive: 0xff8800, emissiveIntensity: .85 })
    const railMat = new T.MeshStandardMaterial({ color: 0x2ce6ff, emissive: 0x16c8ff, emissiveIntensity: .95 })
    dynAssets.push(deckMat, bumpMat, railMat)

    for (const sh of c.magnet.shutters) {
      const len = sh.d1 - sh.d0
      const hw = sh.hw * (c.isUra ? 0.90 : 1)
      const slopeAngle = Math.atan(c.magnet.slope)
      const shGroup = new T.Group()
      const slabGeo = new T.BoxGeometry(hw * 2, .9, len / Math.cos(slopeAngle))
      const slab = new T.Mesh(slabGeo, deckMat)
      slab.position.y = -.45
      shGroup.add(slab)
      const edgeGeo = new T.BoxGeometry(.48, 1.05, len / Math.cos(slopeAngle))
      for (const s of [-1, 1]) {
        const em = new T.Mesh(edgeGeo, bumpMat)
        em.position.set(s * (hw - .24), -.32, 0)
        shGroup.add(em)
      }
      const frontGeo = new T.BoxGeometry(hw * 2, .35, .65)
      const front = new T.Mesh(frontGeo, railMat)
      front.position.set(0, .1, len * .49)
      shGroup.add(front)
      shGroup.rotation.x = -slopeAngle
      const midD = (sh.d0 + sh.d1) * 0.5
      shGroup.position.set(sh.x0, y(midD), -midD)
      group.add(shGroup)
      dynAssets.push(slabGeo, edgeGeo, frontGeo)
      dynList.push({ kind: 'shutter', o: shGroup, sh, d: midD })
    }
  } else {
    // Stage 25 Dynamic Meshes:
    // A. Amber Cracking / Shattering Fragile Glass Panels
    const slopeAngle = Math.atan(c.glass.slope)
    const crackLineMat = new T.MeshBasicMaterial({ color: 0xfff3c4 })
    dynAssets.push(crackLineMat)

    for (const f of c.glass.fragiles) {
      const len = f.d1 - f.d0, shrink = c.isUra ? 0.45 : 0
      const w = (f.r - f.l) - shrink * 2
      const cx = (f.l + f.r) * 0.5, midD = (f.d0 + f.d1) * 0.5
      const fMat = new T.MeshStandardMaterial({ color: 0xffa62b, emissive: 0xff7b00, emissiveIntensity: .62, transparent: true, opacity: .88, roughness: .18 })
      const fGeo = new T.BoxGeometry(w, .55, len / Math.cos(slopeAngle))
      const wrap = new T.Group()
      const slab = new T.Mesh(fGeo, fMat)
      slab.position.y = -.33
      wrap.add(slab)
      // Criss-cross fracture lines on top surface so players immediately recognize fragile glass by shape!
      const barGeo = new T.BoxGeometry(w * .86, .08, .26)
      for (let z = -len * .36; z <= len * .36; z += len * .24) {
        const b1 = new T.Mesh(barGeo, crackLineMat)
        b1.position.set(0, .0, z); b1.rotation.y = .42
        const b2 = new T.Mesh(barGeo, crackLineMat)
        b2.position.set(0, .0, z); b2.rotation.y = -.42
        wrap.add(b1, b2)
      }
      wrap.rotation.x = -slopeAngle
      const baseY = y(midD)
      wrap.position.set(cx, baseY, -midD)
      group.add(wrap)
      dynAssets.push(fMat, fGeo, barGeo)
      dynList.push({ kind: 'fragile', o: wrap, mat: fMat, f, cx, baseY, d: midD })
    }

    // B. Hourglass Alternating Phase Glass Bridges (Group 0 Cyan vs Group 1 Rose)
    for (const p of c.glass.phases) {
      const len = p.d1 - p.d0, shrink = c.isUra ? 0.45 : 0
      const visL = p.group === 1 ? Math.max(0, p.l + shrink) : p.l + shrink
      const visR = p.group === 0 ? Math.min(0, p.r - shrink) : p.r - shrink
      const w = Math.max(1, visR - visL)
      const cx = (visL + visR) * 0.5, midD = (p.d0 + p.d1) * 0.5
      const baseCol = p.group === 0 ? 0x26ecff : 0xff5ca8
      const pMat = new T.MeshStandardMaterial({ color: baseCol, emissive: baseCol, emissiveIntensity: .85, transparent: true, opacity: .9, roughness: .15 })
      const pGeo = new T.BoxGeometry(w, .55, len / Math.cos(slopeAngle))
      const frameMat = new T.MeshBasicMaterial({ color: baseCol, wireframe: true, transparent: true, opacity: .35 })
      const wrap = new T.Group()
      const slab = new T.Mesh(pGeo, pMat)
      slab.position.y = -.28
      const frame = new T.Mesh(pGeo, frameMat)
      frame.position.y = -.28
      wrap.add(slab, frame)
      wrap.rotation.x = -slopeAngle
      wrap.position.set(cx, y(midD), -midD)
      group.add(wrap)
      dynAssets.push(pMat, pGeo, frameMat)
      dynList.push({ kind: 'phase', o: wrap, slab, mat: pMat, p, d: midD, baseCol })
    }
  }

  return {
    group,
    instances: staticMeshes.length + dynList.length,
    update(v) {
      const far = lite ? 275 : 375
      for (const s of staticMeshes) s.o.visible = s.d + 95 > v.d - 85 && s.d - 95 < v.d + far
      if (!reduced) {
        const t = v.tick / 120
        for (const r of rotors) {
          r.o.visible = r.d > v.d - 40 && r.d < v.d + far
          if (r.o.visible) r.o.rotation.z = t * r.speed
        }
      }
      for (const item of dynList) {
        const d = item.d ?? item.coil?.d ?? 0
        const show = d > v.d - 95 && d < v.d + far
        if (item.kind === 'coil') {
          item.wrap.visible = show
          if (!show) continue
          const pol = coilPolarity(item.coil, v.tick, c.isUra)
          const warn = coilWarning(item.coil, v.tick, c.isUra)
          const flash = warn > 0 && Math.floor(v.tick / 8) % 2 === 0
          const mat = flash ? item.warnMat : (pol > 0 ? item.redMat : item.blueMat)
          for (const rm of item.rings) {
            rm.material = mat
            if (!reduced) rm.scale.setScalar(1 + .09 * Math.sin(v.tick * .08))
          }
          item.field.material = pol > 0 ? item.fieldRedMat : item.fieldBlueMat
        } else if (item.kind === 'shutter') {
          item.o.visible = show
          if (!show) continue
          const [, , cx] = shutterSpan(item.sh, v.tick, c.isUra)
          item.o.position.x = cx
        } else if (item.kind === 'fragile') {
          item.o.visible = show
          if (!show) continue
          const broken = v.shattered?.has(item.f.id)
          const crackT = v.cracks?.get(item.f.id) || 0
          if (broken) {
            item.o.position.y = item.baseY - 22
            item.mat.opacity = .12
          } else if (crackT > 0) {
            const u = Math.min(1, crackT / item.f.hold)
            item.o.position.set(item.cx + (reduced ? 0 : Math.sin(v.tick * 1.3) * .35 * u), item.baseY - u * .45, -item.d)
            item.mat.emissiveIntensity = .7 + u * 1.4
            item.mat.opacity = .92
          } else {
            item.o.position.set(item.cx, item.baseY, -item.d)
            item.mat.emissiveIntensity = .62
            item.mat.opacity = .88
          }
        } else if (item.kind === 'phase') {
          item.o.visible = show
          if (!show) continue
          const st = phaseState(item.p, v.tick, c.isUra)
          if (st.solid) {
            item.slab.visible = true
            const blink = st.warn > 0 ? (Math.floor(v.tick / 5) % 2 === 0 ? .35 : 1.0) : .90
            item.mat.opacity = blink
            item.mat.emissiveIntensity = st.warn > 0 ? 1.45 : .85
          } else {
            item.slab.visible = false
          }
        }
      }
    },
    dispose() {
      staticMat.dispose()
      for (const s of staticMeshes) s.o.geometry.dispose()
      for (const a of dynAssets) a.dispose()
    }
  }
}
