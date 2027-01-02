// Stage 10「天空のあべこべ雲海城」専用3Dワールド（+Z が進入してくるソリ側）
import { combine } from './batch.mjs'

const marble = 0xfff4e6, gold = 0xffca3a, skyBlue = 0x4cc9f0, rose = 0xff6b8b,
  indigo = 0x26234a, storm = 0x3b3366, lightning = 0xffe95c, cyan = 0x56f0e8,
  cream = 0xfff8ee, crimson = 0xe63946, white = 0xffffff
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
        const glow = [gold, lightning, cyan, skyBlue, rose].includes(c)
        cache.set(c, new T.MeshStandardMaterial({
          color: c,
          roughness: [marble, cream].includes(c) ? .35 : .42,
          metalness: [gold, storm].includes(c) ? .32 : .06,
          emissive: c,
          emissiveIntensity: c === cyan ? 1.55 : c === lightning ? 1.45 : glow ? .85 : 0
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
  S: '111100111001111', K: '101110100110101', Y: '101101010010010',
  T: '111010010010010', O: '111101101101111', R: '110101110101101',
  M: '1000111011101011000110001', G: '111100101101111', A: '010101111101101',
  L: '100100100100111'
}
function sign(a, str, y, z, s, c) {
  const width = Array.from(str).reduce((n, ch) => n + glyphs[ch].length / 5 + 1, 0) - 1
  let x = -width / 2 + .5
  a.box(indigo, 0, y, z - .5, (width + 2.2) * s, 6.8 * s, .85)
  for (const ch of str) {
    const g = glyphs[ch], w = g.length / 5
    for (let i = 0; i < g.length; i++) {
      if (g[i] === '1') a.box(c, (x + i % w) * s, y + (2 - Math.floor(i / w)) * s, z, .88 * s, .88 * s, .32)
    }
    x += w + 1
  }
  for (const j of [-1, 1]) a.box(gold, 0, y + 3.35 * s * j, z, (width + 2.2) * s, .2, .3)
}

export function skyWorld(T, lite, c, reduced) {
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
    if (b.type === 'skyPillar') {
      a.box(marble, 0, h / 2, 0, w, h, l)
      a.box(gold, 0, h * .88, 0, w + .5, 1.0, l + .5)
      a.orb(lightning, 0, h + 1.8, 0, 3.6, 3.6, 3.6)
      a.box(rose, 0, 2.4, l / 2 + .08, w * .8, .75, .14)
    } else if (b.type === 'stormWall') {
      a.box(storm, 0, h / 2, 0, w, h, l)
      a.box(gold, 0, h - .6, 0, w + .32, .65, l)
    } else {
      const bodyCol = b.type.startsWith('storm') ? storm : b.type === 'cloudWall' ? marble : indigo
      const trimCol = b.type === 'finishSky' ? lightning : gold
      a.box(bodyCol, 0, h / 2, 0, w, h, l)
      a.box(trimCol, 0, h - .55, 0, w + .35, .85, l + .35)
      if (w >= 6) {
        for (let x = -w / 2 + 3.0; x <= w / 2 - 3.0; x += 6.0) {
          a.box(skyBlue, x, Math.min(h - 2.4, 5.0), l / 2 + .07, 2.2, Math.min(h - 3.4, 4.8), .12)
        }
      }
    }
    place(a.bake(), b.x, b.d, 0, b.w)
    if (!['skyPillar', 'stormWall'].includes(b.type)) {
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
          a.beam(cyan, x - 1.55 * j, 3.2 + k * .75, 0, x - .85 * j, 3.2, 0, .27)
          a.beam(cyan, x - 2.3 * j, 3.2 + k * .75, 0, x - 1.55 * j, 3.2, 0, .27)
        }
      }
    }
    if (has) place(a.bake(), 0, d - 2.2, 0, 26)
  }

  // 開幕 SKY 神殿アーチ＆回転黄金リング
  {
    const g = assembly()
    sign(g, 'SKY', 14.8, 1.1, 1.0, lightning)
    g.peak(gold, -18, 22, 0, 6.5, 9.5, 6.5)
    g.peak(gold, 18, 22, 0, 6.5, 9.5, 6.5)
    place(g.bake(), 0, 68, 0, 24)

    const halo = assembly()
    halo.ring(gold, 0, 0, 0, 14, .85)
    halo.ring(skyBlue, 0, 0, .4, 10.5, .42)
    const hMesh = place(halo.bake(), 0, 68, 27, 18)
    anim.push((t) => { hMesh.rotation.z = t * .45 })
  }

  // 雷雲神殿入口（1,284m）
  {
    const e = assembly()
    sign(e, 'STORM', 17.2, 1.2, .92, lightning)
    place(e.bake(), 0, 1284, 0, 24)
  }
  for (let d = 1320; d <= 1840; d += 75) {
    const span = assembly()
    span.box(storm, 0, 17, 0, 54, 1.5, 1.8)
    span.beam(gold, -26, 11, 0, -10, 17, 0, .85)
    span.beam(gold, 26, 11, 0, 10, 17, 0, .85)
    for (const bx of [-13, 0, 13]) span.orb(lightning, bx, 14.2, 0, 2.3, 2.3, 2.3)
    place(span.bake(), 0, d, 0, 26)
  }

  // 沿道の白亜の天空塔・浮遊雲海・頭上の黄金リングアーチ！
  for (let d = 95; d < c.goal - 90; d += lite ? 140 : 95) {
    if (d > 1260 && d < 1900) continue
    for (const side of [-1, 1]) {
      const t = assembly()
      const h = 18 + ((d * 5) % 12)
      t.round(marble, 0, h / 2, 0, 5.4, h, 5.4)
      t.box(gold, 0, h * .55, 0, 6.2, 1.2, 6.2)
      t.peak(gold, 0, h + 5.2, 0, 7.2, 10.5, 7.2)
      t.orb(cream, -side * 3.5, 2.2, 0, 13, 4.8, 11.5)
      t.orb(skyBlue, 0, h + 11.2, 0, 2.4, 2.4, 2.4)
      place(t.bake(), side * 38.5, d, -1.2, 16)
    }
    if (d % 190 === 95) {
      const arch = assembly()
      arch.ring(gold, 0, 14, 0, 36, .75)
      arch.ring(skyBlue, 0, 14, 1.4, 34, .35)
      for (const bx of [-18, 0, 18]) arch.orb(lightning, bx, 32, 0, 2.2, 2.2, 2.2)
      place(arch.bake(), 0, d, 0, 42)
    }
  }

  // ジャンプ台
  for (const [d, x, w] of c.jumps) {
    const r = assembly()
    const rw = w * 2
    r.box(rose, 0, .42, 0, rw, .84, 5.2, 0, .24)
    for (let i = -1; i <= 1; i += 2) r.box(gold, i * (rw / 2 - .2), .9, -.4, .35, 1.5, 5.4)
    r.box(cream, 0, .92, .4, rw * .7, .12, 1.2, 0, .24)
    place(r.bake(), x, d, 0, w + 2)
  }

  // ゴール天空城大門（3,100m）
  {
    const end = assembly()
    for (const j of [-1, 1]) {
      end.round(marble, j * 12, 9.5, 0, 2.2, 21, 2.2)
      end.peak(gold, j * 12, 23, 0, 5.2, 8.5, 5.2)
    }
    for (let i = -12; i < 12; i++) {
      for (const j of [0, 1, 2]) end.box((i + j) % 2 === 0 ? white : indigo, i + .5, j + 10.5, 0, 1, 1, .45)
    }
    sign(end, 'GOAL', 15.2, .65, 1.05, lightning)
    place(end.bake(), 0, c.goal, 0, 16, 14)
    for (let i = 0; i < 4; i++) {
      const stripe = assembly()
      for (let j = -16; j < 16; j++) stripe.box((j + i) % 2 === 0 ? white : indigo, j + .5, 0, 0, 1, .05, 1)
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

export function skyTraffic(T, c, lite, reduced) {
  const { assembly, release } = builder(T, lite)
  const node = new T.Group()
  const runners = []

  function makeVehicle(type, a) {
    const m = assembly()
    if (type === 'cloud') {
      m.orb(storm, -1.6, 2.3, 0, 3.2, 2.2, 2.4)
      m.orb(storm, 1.6, 2.3, 0, 3.2, 2.2, 2.4)
      m.orb(indigo, 0, 2.8, 0, 3.8, 2.4, 2.6)
      m.peak(lightning, 0, .9, 0, 1.1, 2.1, 1.1, Math.PI)
    } else if (type === 'griffin') {
      m.orb(gold, 0, 2.2, 0, 3.2, 2.0, 2.2)
      m.box(cream, -2.1, 2.8, 0, 2.4, .55, 1.4, .28)
      m.box(cream, 2.1, 2.8, 0, 2.4, .55, 1.4, -.28)
      m.orb(rose, 0, 3.2, .9, 1.1, 1.1, .9)
    } else if (type === 'balloon') {
      m.box(gold, 0, .95, 0, 2.4, 1.3, 1.8)
      m.orb(rose, 0, 3.2, 0, 4.4, 3.4, 3.2)
      m.orb(skyBlue, 0, 3.2, .3, 3.0, 3.5, 3.3)
    } else {
      // airship（天空戦艦）
      const w = a.w * 1.95
      m.box(indigo, 0, 1.55, 0, w, 2.4, a.l * 1.8)
      m.box(gold, 0, 2.95, 0, w + .2, .45, a.l * 1.9)
      for (let x = -w * .36; x <= w * .36; x += w * .18) {
        m.box(skyBlue, x, 1.9, a.l * .92, 1.4, 1.1, .16)
      }
      m.orb(crimson, 0, 3.6, 0, 4.2, 1.3, 2.0)
    }
    return m.bake()
  }

  for (const a of c.traffic) {
    const track = assembly()
    track.box(indigo, 0, .06, 0, 88, .12, a.l * 2.15)
    for (const z of [-a.l * .78, a.l * .78]) track.box(gold, 0, .15, z, 88, .14, .22)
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
            if (!reduced && (r.a.type === 'balloon' || r.a.type === 'griffin')) o.position.y = r.a.base + Math.sin(t * 4.2 + i) * .3
          }
        })
      }
    },
    dispose() { release() }
  }
}
