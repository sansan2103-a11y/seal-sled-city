// Stage 6「からくり時計塔」専用3Dワールド（+Z が進入してくるソリ側）
// 静的アセンブリは combine() で1ドローコールへ統合し、iPhone/Lite描画でも軽快に動作。
import { combine } from './batch.mjs'

const bronze = 0x5c3a21, brass = 0xd49b38, gold = 0xffcc4d, copper = 0xb85b35,
  mahogany = 0x3b1f1a, ivory = 0xfff3d4, slate = 0x2a3146, teal = 0x1d8a99,
  cyan = 0x56f0e8, amber = 0xffa630, crimson = 0xd9383a, white = 0xfffaf0,
  night = 0x1c1c2e
const tau = 2 * Math.PI

function builder(T, lite) {
  const cube = new T.BoxGeometry()
  const cyl = new T.CylinderGeometry(.5, .5, 1, lite ? 8 : 14)
  const cone = new T.CylinderGeometry(.02, .5, 1, 10)
  const ball = new T.SphereGeometry(.5, lite ? 7 : 12, lite ? 5 : 8)
  const cache = new Map(), source = new Set([cube, cyl, cone, ball])

  function assembly() {
    const root = new T.Group()
    function put(g, c, x, y, z, w, h, l, rz = 0, rx = 0, ry = 0) {
      if (!cache.has(c)) {
        const glow = [gold, ivory, cyan, amber].includes(c)
        cache.set(c, new T.MeshStandardMaterial({
          color: c,
          roughness: glow ? .32 : .55,
          metalness: [brass, copper, bronze].includes(c) ? .32 : .06,
          emissive: c,
          emissiveIntensity: c === cyan ? 1.5 : glow ? 0.95 : 0
        }))
      }
      const o = new T.Mesh(g, cache.get(c))
      o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(w, h, l)
      root.add(o)
      return o
    }
    const box = (...a) => put(cube, ...a)
    const round = (...a) => put(cyl, ...a)
    const peak = (...a) => put(cone, ...a)
    const orb = (...a) => put(ball, ...a)
    function beam(c, x, y, z, u, v, w, r = .28) {
      const vec = new T.Vector3(u - x, v - y, w - z)
      box(c, (x + u) / 2, (y + v) / 2, (z + w) / 2, r, vec.length(), r)
        .quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vec.normalize())
    }
    function ring(c, x, y, z, r, t) {
      put(new T.TorusGeometry(r, t, 6, lite ? 24 : 44), c, x, y, z, 1, 1, 1)
    }
    function cog(c, x, y, z, r, teeth, thick = .7) {
      ring(c, x, y, z, r, thick * .65)
      ring(brass, x, y, z, r * .46, thick * .45)
      for (let i = 0; i < teeth; i++) {
        const a = i * tau / teeth
        box(c, x + Math.cos(a) * (r + thick * .75), y + Math.sin(a) * (r + thick * .75), z, thick * 1.15, thick * 1.15, thick, a)
      }
      for (let i = 0; i < 4; i++) {
        const a = i * tau / 4
        beam(c, x, y, z, x + Math.cos(a) * r, y + Math.sin(a) * r, z, thick * .5)
      }
      orb(gold, x, y, z, thick * 1.8, thick * 1.8, thick * 1.4)
    }
    function bake() {
      for (const a of combine(T, root)) source.add(a)
      const m = root.children[0]
      m.geometry.computeBoundingSphere()
      return m
    }
    return { box, round, peak, orb, beam, ring, cog, bake }
  }
  return { assembly, release() { for (const o of source) o.dispose() } }
}

const glyphs = {
  T: '111010010010010', I: '111010010010111', M: '1000111011101011000110001',
  E: '111100110100111', G: '111100101101111', O: '111101101101111',
  A: '010101111101101', L: '100100100100111', B: '110101110101110',
  F: '111100110100100', R: '110101110101101', Y: '101101010010010',
  H: '101101111101101'
}
function sign(a, str, y, z, s, c) {
  const width = Array.from(str).reduce((n, ch) => n + glyphs[ch].length / 5 + 1, 0) - 1
  let x = -width / 2 + .5
  a.box(mahogany, 0, y, z - .5, (width + 2.2) * s, 6.8 * s, .85)
  for (const ch of str) {
    const g = glyphs[ch], w = g.length / 5
    for (let i = 0; i < g.length; i++) {
      if (g[i] === '1') a.box(c, (x + i % w) * s, y + (2 - Math.floor(i / w)) * s, z, .88 * s, .88 * s, .32)
    }
    x += w + 1
  }
  for (const j of [-1, 1]) a.box(gold, 0, y + 3.35 * s * j, z, (width + 2.2) * s, .2, .3)
}

export function clockwork(T, lite, c, reduced) {
  const { assembly, release } = builder(T, lite)
  const group = new T.Group(), pieces = [], anim = []
  const place = (o, x, d, h = 0, range = 0, near = 4) => {
    o.position.set(x, c.ground(d, x) + h, -d)
    group.add(o)
    pieces.push({ o, d, range, near })
    return o
  }

  // 1. 全障壁（barriers）の実体＋通り道の光る矢印（フェアな視認性）
  const gateRows = new Map()
  for (const b of c.obstacles) {
    const a = assembly()
    const w = b.w * 2, h = b.h, l = b.l * 2
    if (b.type === 'clockPillar') {
      // いじわる中央柱：真鍮＋回転歯車飾り＋警告ストライプ
      a.box(mahogany, 0, h / 2, 0, w, h, l)
      a.box(brass, 0, h * .88, 0, w + .5, 1.0, l + .5)
      a.box(crimson, 0, 2.2, l / 2 + .06, w * .86, 1.1, .14)
      a.box(gold, 0, 3.6, l / 2 + .06, w * .86, .55, .14)
      a.cog(brass, 0, h * .6, l / 2 + .35, 2.2, 8, .35)
    } else if (b.type === 'belfryWall') {
      a.box(mahogany, 0, h / 2, 0, w, h, l)
      a.box(bronze, 0, h * .5, 0, w + .3, .9, l)
      a.box(gold, 0, h - .7, 0, w + .35, .6, l)
    } else {
      const bodyCol = b.type.startsWith('belfry') ? mahogany : b.type === 'cogWall' ? slate : bronze
      const trimCol = b.type === 'finishGate' ? gold : brass
      a.box(bodyCol, 0, h / 2, 0, w, h, l)
      a.box(trimCol, 0, h - .6, 0, w + .3, .8, l + .3)
      a.box(copper, 0, 1.2, l / 2 + .05, w * .92, .75, .14)
      if (w >= 8) {
        for (let x = -w / 2 + 3.2; x <= w / 2 - 3.2; x += 6.4) {
          a.box(amber, x, Math.min(h - 2.4, 5.2), l / 2 + .06, 1.6, 2.2, .12)
        }
      }
    }
    place(a.bake(), b.x, b.d, 0, b.w)
    if (!['clockPillar', 'belfryWall'].includes(b.type)) {
      if (!gateRows.has(b.d)) gateRows.set(b.d, [])
      gateRows.get(b.d).push(b)
    }
  }

  // 実際の開口部の左右端にシアン色のガイド矢印
  for (const [d, row] of gateRows) {
    row.sort((p, q) => p.x - q.x)
    const a = assembly()
    let has = false
    for (let i = 1; i < row.length; i++) {
      const m = row[i - 1].x + row[i - 1].w, n = row[i].x - row[i].w
      if (n <= m + 1) continue
      has = true
      for (const x of [m, n]) {
        const j = x === m ? 1 : -1
        for (const k of [-1, 1]) {
          a.beam(cyan, x - 1.55 * j, 3.2 + k * .75, 0, x - .85 * j, 3.2, 0, .27)
          a.beam(cyan, x - 2.3 * j, 3.2 + k * .75, 0, x - 1.55 * j, 3.2, 0, .27)
        }
      }
    }
    if (has) place(a.bake(), 0, d - 2.2, 0, 26)
  }

  // 2. スタート直後の巨大時計盤アーチ（68m）
  {
    const face = assembly()
    face.ring(gold, 0, 0, 0, 14, 1.1)
    face.round(ivory, 0, 0, -.5, 27, .7, 27, 0, Math.PI / 2)
    for (let i = 0; i < 12; i++) {
      const ang = i * tau / 12
      face.box(mahogany, Math.cos(ang) * 11.2, Math.sin(ang) * 11.2, .12, .65, 2.2, .25, ang - Math.PI / 2)
    }
    face.orb(gold, 0, 0, .35, 2.2, 2.2, .8)
    place(face.bake(), 0, 68, 25, 22)

    const handMin = assembly()
    handMin.box(crimson, 0, 4.8, .3, .75, 9.6, .3)
    const hm = place(handMin.bake(), 0, 67.5, 25, 14)

    const handHr = assembly()
    handHr.box(mahogany, 0, 3.1, .2, 1.05, 6.2, .3)
    const hh = place(handHr.bake(), 0, 67.7, 25, 14)

    const banner = assembly()
    sign(banner, 'TIME', 14.2, 1.1, .95, gold)
    place(banner.bake(), 0, 68, 0, 16)

    anim.push((t) => {
      hm.rotation.z = -t * .42
      hh.rotation.z = -t * .06
    })
  }

  // 3. ランドマーク回転大歯車タワー（220m, 620m, 1468m, 1696m）
  for (const d of [220, 620, 1468, 1696]) {
    const big = assembly()
    big.cog(brass, 0, 0, 0, 15, 16, 1.1)
    const g1 = place(big.bake(), -28, d, 24, 24)

    const small = assembly()
    small.cog(copper, 0, 0, 0, 10.5, 12, 1.0)
    const g2 = place(small.bake(), 27, d, 22, 20)

    const dir = d % 4 === 0 ? 1 : -1
    anim.push((t) => {
      g1.rotation.z = t * .28 * dir
      g2.rotation.z = -t * .41 * dir
    })
  }

  // 4. 大鐘楼アーチ屋根（862m〜1240m）
  {
    const entry = assembly()
    sign(entry, 'BELFRY', 17.5, 1.2, .85, amber)
    entry.peak(copper, -22, 22, 0, 8, 10, 8)
    entry.peak(copper, 22, 22, 0, 8, 10, 8)
    place(entry.bake(), 0, 862, 0, 26)
  }
  for (let d = 892; d <= 1212; d += 64) {
    const beamArch = assembly()
    beamArch.box(bronze, 0, 16.5, 0, 52, 1.6, 2.0)
    beamArch.beam(copper, -25, 11, 0, -10, 16.5, 0, .9)
    beamArch.beam(copper, 25, 11, 0, 10, 16.5, 0, .9)
    for (const bx of [-12, 0, 12]) {
      beamArch.round(gold, bx, 13.8, 0, 1.8, 2.4, 1.8)
      beamArch.orb(amber, bx, 12.4, 0, 1.1, 1.1, 1.1)
    }
    place(beamArch.bake(), 0, d, 0, 26)
  }

  // 5. ジャンプ台（赤×金のからくりスロープ）
  for (const [d, x, w] of c.jumps) {
    const r = assembly()
    const rw = w * 2
    r.box(crimson, 0, .42, 0, rw, .84, 5.2, 0, .24)
    for (let i = -1; i <= 1; i += 2) r.box(gold, i * (rw / 2 - .2), .9, -.4, .35, 1.5, 5.4)
    r.box(ivory, 0, .92, .4, rw * .7, .12, 1.2, 0, .24)
    place(r.bake(), x, d, 0, w + 2)
  }

  // 6. 沿道の時計塔シルエット＆街灯（遠景のにぎやかさ）
  for (let d = 95; d < c.goal - 90; d += lite ? 140 : 88) {
    if (d > 840 && d < 1260) continue
    for (const side of [-1, 1]) {
      const t = assembly()
      const h = 15 + ((d * 7) % 11)
      t.box(slate, 0, h / 2, 0, 7.5, h, 7.5)
      t.peak(copper, 0, h + 4.5, 0, 9.2, 9, 9.2)
      t.orb(gold, 0, h + 9.4, 0, 1.6, 1.6, 1.6)
      t.round(ivory, 0, h - 2.6, side * 0 + 3.9, 4.4, .35, 4.4, 0, Math.PI / 2)
      place(t.bake(), side * 46.5, d, -1.2, 12)
    }
  }

  // 7. ゴール大時計門（2,100m）
  {
    const end = assembly()
    for (const j of [-1, 1]) {
      end.round(bronze, j * 12, 9, 0, 2.0, 20, 2.0)
      end.round(gold, j * 12, 17, 0, 2.9, 2.2, 2.9)
      end.peak(copper, j * 12, 22, 0, 4.8, 7.5, 4.8)
    }
    for (let i = -12; i < 12; i++) {
      for (const j of [0, 1, 2]) end.box((i + j) % 2 === 0 ? white : night, i + .5, j + 10.5, 0, 1, 1, .45)
    }
    sign(end, 'GOAL', 15.2, .65, 1.05, gold)
    place(end.bake(), 0, c.goal, 0, 16, 14)

    for (let i = 0; i < 4; i++) {
      const stripe = assembly()
      for (let j = -16; j < 16; j++) stripe.box((j + i) % 2 === 0 ? white : night, j + .5, 0, 0, 1, .05, 1)
      place(stripe.bake(), 0, c.goal - 4 + i, .05, 16)
    }
  }

  return {
    group,
    instances: pieces.length,
    update(v) {
      const maxD = lite ? 245 : 325
      for (const p of pieces) {
        p.o.visible = p.d + p.range >= v.d - p.near && p.d - p.range <= v.d + maxD
      }
      if (!reduced) {
        const t = v.tick / 120
        for (const fn of anim) fn(t)
      }
    },
    dispose() { release() }
  }
}

// 動くからくり横断ギミック（gear / pendulum / automaton / bellcar）
export function clockTraffic(T, c, lite, reduced) {
  const { assembly, release } = builder(T, lite)
  const node = new T.Group()
  const runners = []

  function makeVehicle(type, a) {
    const m = assembly()
    if (type === 'gear') {
      m.cog(brass, 0, 2.2, 0, 2.35, 10, 1.1)
      m.orb(crimson, 0, 2.2, 0, 1.2, 1.2, 1.6)
    } else if (type === 'pendulum') {
      m.box(bronze, 0, 5.2, 0, .55, 6.2, .55)
      m.round(gold, 0, 2.0, 0, 3.8, 1.1, 3.8, 0, Math.PI / 2)
      m.orb(amber, 0, 2.0, .65, 1.5, 1.5, .6)
    } else if (type === 'automaton') {
      m.box(copper, 0, 1.65, 0, a.w * 1.9, 2.3, a.l * 1.8)
      m.box(brass, 0, 2.85, 0, a.w * 1.3, .75, a.l * 1.45)
      m.box(cyan, 0, 2.0, a.l * .92, a.w * 1.4, .9, .16)
      // 屋根のぜんまいネジ
      m.round(gold, 0, 3.55, 0, .35, 1.1, .35)
      m.ring(gold, -.6, 4.1, 0, .55, .16)
      m.ring(gold, .6, 4.1, 0, .55, .16)
    } else {
      // bellcar（鐘列車）
      const w = a.w * 1.95
      m.box(mahogany, 0, 1.65, 0, w, 2.6, a.l * 1.8)
      m.box(gold, 0, 3.05, 0, w + .2, .4, a.l * 1.88)
      m.box(brass, 0, .5, 0, w + .1, .55, a.l * 1.9)
      for (let x = -w * .38; x <= w * .38; x += w * .19) {
        m.box(cyan, x, 1.95, a.l * .92, 1.45, 1.1, .16)
      }
      for (const x of [-w * .28, 0, w * .28]) {
        m.round(gold, x, 3.75, 0, 1.1, 1.0, 1.1)
      }
    }
    return m.bake()
  }

  for (const a of c.traffic) {
    // 走行レーンの真鍮レール帯
    const track = assembly()
    track.box(slate, 0, .06, 0, 88, .12, a.l * 2.15)
    for (const z of [-a.l * .78, a.l * .78]) track.box(brass, 0, .15, z, 88, .14, .22)
    const railMesh = track.bake()
    railMesh.position.set(0, a.base, -a.d)
    node.add(railMesh)

    const count = Math.ceil(96 / a.period) + 2
    const proto = makeVehicle(a.type, a)
    const pool = []
    for (let i = 0; i < count; i++) {
      const o = i === 0 ? proto : new T.Mesh(proto.geometry, proto.material)
      o.position.set(0, a.base, -a.d)
      node.add(o)
      pool.push(o)
    }
    runners.push({ a, railMesh, pool })
  }

  return {
    node,
    update(v) {
      const maxD = lite ? 235 : 310
      const t = v.tick / 120
      for (const r of runners) {
        const vis = r.a.d >= v.d - 10 && r.a.d <= v.d + maxD
        r.railMesh.visible = vis
        const shift = r.a.phase + r.a.speed * t
        const start = Math.floor((-48 - shift) / r.a.period)
        r.pool.forEach((o, i) => {
          if (!vis) { o.visible = false; return }
          const x = shift + (start + i) * r.a.period
          o.visible = Math.abs(x) <= 46 + r.a.w
          if (o.visible) {
            o.position.x = x
            if (!reduced && r.a.type === 'gear') o.rotation.z = -x * .35
            if (!reduced && r.a.type === 'pendulum') o.rotation.z = Math.sin(t * 5.2 + i) * .18
          }
        })
      }
    },
    dispose() { release() }
  }
}
