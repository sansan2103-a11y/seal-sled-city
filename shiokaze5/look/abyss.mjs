// Stage 9「深海ガラス海底トンネル」専用3Dワールド（+Z が進入してくるソリ側）
import { combine } from './batch.mjs'

const deepBlue = 0x102a4c, navy = 0x1a4472, teal = 0x189ab4, aqua = 0x4df5f0,
  coral = 0xff6b8b, gold = 0xffd15c, pearl = 0xe8fbff, glass = 0x7bdff2,
  yellow = 0xffbe3b, abyss = 0x0b1a30, white = 0xffffff
const tau = 2 * Math.PI

function builder(T, lite) {
  const cube = new T.BoxGeometry()
  const cyl = new T.CylinderGeometry(.5, .5, 1, lite ? 8 : 14)
  const cone = new T.CylinderGeometry(.02, .5, 1, 8)
  const ball = new T.SphereGeometry(.5, lite ? 7 : 12, lite ? 5 : 8)
  const cache = new Map(), source = new Set([cube, cyl, cone, ball])

  function assembly() {
    const root = new T.Group()
    function put(g, c, x, y, z, w, h, l, rz = 0, rx = 0, ry = 0) {
      if (!cache.has(c)) {
        const glow = [aqua, coral, gold, pearl, glass, yellow].includes(c)
        cache.set(c, new T.MeshStandardMaterial({
          color: c,
          roughness: [glass, pearl].includes(c) ? .2 : .45,
          metalness: [navy, teal, gold].includes(c) ? .28 : .06,
          emissive: c,
          emissiveIntensity: c === aqua ? 1.5 : c === coral ? 1.1 : glow ? .8 : 0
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
      put(new T.TorusGeometry(r, t, 6, lite ? 24 : 42), c, x, y, z, 1, 1, 1)
    }
    function bake() {
      for (const a of combine(T, root)) source.add(a)
      const m = root.children[0]
      m.geometry.computeBoundingSphere()
      return m
    }
    return { box, round, peak, orb, beam, ring, bake }
  }
  return { assembly, release() { for (const o of source) o.dispose() } }
}

const glyphs = {
  A: '010101111101101', B: '110101110101110', Y: '101101010010010',
  S: '111100111001111', T: '111010010010010', R: '110101110101101',
  E: '111100110100111', N: '1000111001101011001110001', C: '111100100100111',
  H: '101101111101101', G: '111100101101111', O: '111101101101111', L: '100100100100111'
}
function sign(a, str, y, z, s, c) {
  const width = Array.from(str).reduce((n, ch) => n + glyphs[ch].length / 5 + 1, 0) - 1
  let x = -width / 2 + .5
  a.box(abyss, 0, y, z - .5, (width + 2.2) * s, 6.8 * s, .85)
  for (const ch of str) {
    const g = glyphs[ch], w = g.length / 5
    for (let i = 0; i < g.length; i++) {
      if (g[i] === '1') a.box(c, (x + i % w) * s, y + (2 - Math.floor(i / w)) * s, z, .88 * s, .88 * s, .32)
    }
    x += w + 1
  }
  for (const j of [-1, 1]) a.box(aqua, 0, y + 3.35 * s * j, z, (width + 2.2) * s, .2, .3)
}

export function abyssWorld(T, lite, c, reduced) {
  const { assembly, release } = builder(T, lite)
  const group = new T.Group(), pieces = [], anim = []
  const place = (o, x, d, h = 0, range = 0, near = 4) => {
    o.position.set(x, c.ground(d, x) + h, -d)
    group.add(o)
    pieces.push({ o, d, range, near })
    return o
  }

  const gateRows = new Map()
  for (const b of c.obstacles) {
    const a = assembly()
    const w = b.w * 2, h = b.h, l = b.l * 2
    if (b.type === 'coralPillar') {
      a.box(deepBlue, 0, h / 2, 0, w, h, l)
      a.orb(coral, 0, h + 1.4, 0, w * 1.15, 4.2, w * 1.15)
      a.box(aqua, 0, 2.4, l / 2 + .08, w * .8, .7, .14)
    } else if (b.type === 'trenchWall') {
      a.box(abyss, 0, h / 2, 0, w, h, l)
      a.box(teal, 0, h * .55, 0, w + .25, h * .55, l * .8)
      a.box(aqua, 0, h - .6, 0, w + .32, .6, l)
    } else {
      const bodyCol = b.type.startsWith('trench') ? abyss : b.type === 'reefWall' ? navy : deepBlue
      const trimCol = b.type === 'finishAbyss' ? gold : glass
      a.box(bodyCol, 0, h / 2, 0, w, h, l)
      a.box(trimCol, 0, h - .55, 0, w + .35, .85, l + .35)
      if (w >= 6) {
        for (let x = -w / 2 + 3.0; x <= w / 2 - 3.0; x += 6.0) {
          a.round(aqua, x, Math.min(h - 2.4, 4.8), l / 2 + .08, 2.2, .16, 2.2, 0, Math.PI / 2)
        }
      }
    }
    place(a.bake(), b.x, b.d, 0, b.w)
    if (!['coralPillar', 'trenchWall'].includes(b.type)) {
      if (!gateRows.has(b.d)) gateRows.set(b.d, [])
      gateRows.get(b.d).push(b)
    }
  }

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
          a.beam(aqua, x - 1.55 * j, 3.2 + k * .75, 0, x - .85 * j, 3.2, 0, .27)
          a.beam(aqua, x - 2.3 * j, 3.2 + k * .75, 0, x - 1.55 * j, 3.2, 0, .27)
        }
      }
    }
    if (has) place(a.bake(), 0, d - 2.2, 0, 26)
  }

  // ガラス海底トンネルのリブアーチ（コース全体）
  for (let d = 68; d < c.goal - 60; d += lite ? 160 : 96) {
    const rib = assembly()
    rib.ring(glass, 0, 12, 0, 34, .75)
    rib.orb(aqua, -31, 22, 0, 2.2, 2.2, 2.2)
    rib.orb(aqua, 31, 22, 0, 2.2, 2.2, 2.2)
    place(rib.bake(), 0, d, 0, 36)
  }

  // 開幕 ABYSS ゲート
  {
    const g = assembly()
    sign(g, 'ABYSS', 14.8, 1.1, .95, aqua)
    g.orb(coral, -18, 22, 0, 5.5, 5.5, 5.5)
    g.orb(coral, 18, 22, 0, 5.5, 5.5, 5.5)
    place(g.bake(), 0, 68, 0, 24)
  }

  // 海溝回廊入口
  {
    const e = assembly()
    sign(e, 'TRENCH', 17.2, 1.2, .9, coral)
    place(e.bake(), 0, 1152, 0, 24)
  }

  // 発光泡オーブ群＆沿道の巨大サンゴ礁・揺らめく昆布森・海底ガラスアーチ・沈没神殿柱！
  for (let d = 95; d < c.goal - 95; d += 95) {
    if (d > 1130 && d < 1715) continue
    for (const s of [-1, 1]) {
      const a = assembly()
      // 古代海底神殿の柱＋鮮やかなサンゴ＆光るイソギンチャク
      const h = 16 + ((d * 3) % 10)
      a.round(teal, 0, h / 2, 0, 4.2, h, 4.2)
      a.box(pearl, 0, h + .6, 0, 5.4, 1.3, 5.4)
      a.orb(coral, -s * 3.8, 3.8, 3.5, 5.2, 4.6, 4.4)
      a.orb(aqua, -s * 4.4, 7.2, -3.5, 3.4, 3.4, 3.4)
      // 背の高い昆布シルエット
      a.box(deepBlue, -s * 2.5, 9.5, -5.5, 1.2, 18, .6, s * .14)
      a.box(teal, -s * 1.5, 11.5, 5.5, 1.1, 21, .6, -s * .12)
      place(a.bake(), s * 37.5, d, -1.5, 18)
    }
    if (d % 190 === 95) {
      const arch = assembly()
      arch.ring(aqua, 0, 12, 0, 35, .55)
      for (const bx of [-20, 0, 20]) arch.orb(pearl, bx, 26, 0, 2.4, 2.4, 2.4)
      place(arch.bake(), 0, d, 0, 40)
    }
  }
  for (const d of [226, 654, 1480, 1976, 2264]) {
    const b = assembly()
    b.orb(pearl, -18, 24, 0, 4.4, 4.4, 4.4)
    b.orb(aqua, 18, 27, 0, 3.6, 3.6, 3.6)
    b.orb(coral, 0, 30, 0, 3.2, 3.2, 3.2)
    const m = place(b.bake(), 0, d, 0, 24)
    const baseY = m.position.y
    anim.push((t) => { m.position.y = baseY + Math.sin(t * 1.4 + d) * 1.4 })
  }

  // ゴール海底神殿門（2,800m）
  {
    const end = assembly()
    for (const j of [-1, 1]) {
      end.round(teal, j * 12, 9.5, 0, 2.0, 20, 2.0)
      end.orb(gold, j * 12, 20.5, 0, 4.6, 4.6, 4.6)
    }
    for (let i = -12; i < 12; i++) {
      for (const j of [0, 1, 2]) end.box((i + j) % 2 === 0 ? white : abyss, i + .5, j + 10.5, 0, 1, 1, .45)
    }
    sign(end, 'GOAL', 15.2, .65, 1.05, gold)
    place(end.bake(), 0, c.goal, 0, 16, 14)
    for (let i = 0; i < 4; i++) {
      const stripe = assembly()
      for (let j = -16; j < 16; j++) stripe.box((j + i) % 2 === 0 ? white : abyss, j + .5, 0, 0, 1, .05, 1)
      place(stripe.bake(), 0, c.goal - 4 + i, .05, 16)
    }
  }

  // ジャンプ台
  for (const [d, x, w] of c.jumps) {
    const r = assembly()
    const rw = w * 2
    r.box(coral, 0, .42, 0, rw, .84, 5.2, 0, .24)
    for (let i = -1; i <= 1; i += 2) r.box(aqua, i * (rw / 2 - .2), .9, -.4, .35, 1.5, 5.4)
    r.box(pearl, 0, .92, .4, rw * .7, .12, 1.2, 0, .24)
    place(r.bake(), x, d, 0, w + 2)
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

export function abyssTraffic(T, c, lite, reduced) {
  const { assembly, release } = builder(T, lite)
  const node = new T.Group()
  const runners = []

  function makeVehicle(type, a) {
    const m = assembly()
    if (type === 'jelly') {
      m.orb(coral, 0, 3.0, 0, 4.6, 2.4, 3.2)
      m.orb(aqua, 0, 2.5, 0, 3.2, 1.2, 2.4)
      for (const x of [-1.4, -.5, .5, 1.4]) m.round(pearl, x, 1.2, 0, .28, 2.2, .28)
    } else if (type === 'shark') {
      const w = a.w * 1.9
      m.orb(navy, 0, 1.9, 0, w, 2.4, 2.5)
      m.peak(teal, 0, 3.4, 0, 1.4, 1.8, 1.4)
      m.orb(aqua, w * .34, 2.1, .95, .6, .6, .4)
      m.orb(coral, -w * .48, 1.9, 0, 1.3, 2.2, .6)
    } else if (type === 'diver') {
      m.orb(yellow, 0, 2.1, 0, 4.6, 2.7, 2.4)
      m.round(gold, 0, 3.6, 0, 1.1, 1.2, 1.1)
      m.orb(aqua, 0, 2.1, 1.15, 1.6, 1.5, .4)
    } else {
      // whale（クジラ特急）
      const w = a.w * 1.95
      m.box(deepBlue, 0, 1.65, 0, w, 2.6, a.l * 1.8)
      m.box(aqua, 0, 3.0, 0, w * .95, .4, a.l * 1.85)
      for (let x = -w * .36; x <= w * .36; x += w * .18) {
        m.round(pearl, x, 1.9, a.l * .92, 1.3, .16, 1.3, 0, Math.PI / 2)
      }
      m.peak(gold, 0, 3.7, 0, 1.6, 1.4, 1.6)
    }
    return m.bake()
  }

  for (const a of c.traffic) {
    const track = assembly()
    track.box(abyss, 0, .06, 0, 88, .12, a.l * 2.15)
    for (const z of [-a.l * .78, a.l * .78]) track.box(aqua, 0, .15, z, 88, .14, .22)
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
            if (!reduced && r.a.type === 'jelly') o.position.y = r.a.base + Math.sin(t * 4.5 + i) * .35
          }
        })
      }
    },
    dispose() { release() }
  }
}
