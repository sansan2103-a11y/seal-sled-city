// Stage 8「からくり忍者城」専用3Dワールド（+Z が進入してくるソリ側）
// 静的アセンブリは combine() で1ドローコールへ統合し、dispose() で完全解放。
import { combine } from './batch.mjs'

const lacquer = 0x241620, vermilion = 0xd92e2e, gold = 0xffc83d, slate = 0x283244,
  shoji = 0xfff3d6, wood = 0x5c3624, steel = 0xc9d7e8, jade = 0x3ef0c8,
  lantern = 0xff9a2e, sakura = 0xff8ab4, ink = 0x161422, white = 0xfffaf0
const tau = 2 * Math.PI

function builder(T, lite) {
  const cube = new T.BoxGeometry()
  const cyl = new T.CylinderGeometry(.5, .5, 1, lite ? 8 : 14)
  const cone = new T.CylinderGeometry(.02, .5, 1, 8)
  const oct = new T.OctahedronGeometry(.5)
  const cache = new Map(), source = new Set([cube, cyl, cone, oct])

  function assembly() {
    const root = new T.Group()
    function put(g, c, x, y, z, w, h, l, rz = 0, rx = 0, ry = 0) {
      if (!cache.has(c)) {
        const glow = [gold, shoji, jade, lantern, sakura].includes(c)
        cache.set(c, new T.MeshStandardMaterial({
          color: c,
          roughness: [steel, gold].includes(c) ? .25 : .52,
          metalness: [steel, gold, slate].includes(c) ? .34 : .06,
          emissive: c,
          emissiveIntensity: c === jade ? 1.55 : c === lantern ? 1.25 : glow ? .82 : 0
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
    const gem = (...a) => put(oct, ...a)
    function beam(c, x, y, z, u, v, w, r = .28) {
      const vec = new T.Vector3(u - x, v - y, w - z)
      box(c, (x + u) / 2, (y + v) / 2, (z + w) / 2, r, vec.length(), r)
        .quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vec.normalize())
    }
    function starBlade(c, x, y, z, r, thick = .45) {
      round(gold, x, y, z, r * .6, thick * 1.1, r * .6, 0, Math.PI / 2)
      for (let i = 0; i < 4; i++) {
        const a = i * tau / 4
        box(c, x + Math.cos(a) * r * .75, y + Math.sin(a) * r * .75, z, r * 1.15, r * .46, thick, a + .28)
      }
    }
    function bake() {
      for (const a of combine(T, root)) source.add(a)
      const m = root.children[0]
      m.geometry.computeBoundingSphere()
      return m
    }
    return { box, round, peak, gem, beam, starBlade, bake }
  }
  return { assembly, release() { for (const o of source) o.dispose() } }
}

const glyphs = {
  N: '1000111001101011001110001', I: '111010010010111', J: '001001001101010',
  A: '010101111101101', K: '101110100110101', E: '111100110100111',
  P: '110101110100100', G: '111100101101111', O: '111101101101111',
  L: '100100100100111'
}
function sign(a, str, y, z, s, c) {
  const width = Array.from(str).reduce((n, ch) => n + glyphs[ch].length / 5 + 1, 0) - 1
  let x = -width / 2 + .5
  a.box(ink, 0, y, z - .5, (width + 2.2) * s, 6.8 * s, .85)
  for (const ch of str) {
    const g = glyphs[ch], w = g.length / 5
    for (let i = 0; i < g.length; i++) {
      if (g[i] === '1') a.box(c, (x + i % w) * s, y + (2 - Math.floor(i / w)) * s, z, .88 * s, .88 * s, .32)
    }
    x += w + 1
  }
  for (const j of [-1, 1]) a.box(gold, 0, y + 3.35 * s * j, z, (width + 2.2) * s, .2, .3)
}

export function castle(T, lite, c, reduced) {
  const { assembly, release } = builder(T, lite)
  const group = new T.Group(), pieces = [], anim = []
  const place = (o, x, d, h = 0, range = 0, near = 4) => {
    o.position.set(x, c.ground(d, x) + h, -d)
    group.add(o)
    pieces.push({ o, d, range, near })
    return o
  }

  // 1. 全城壁＆障子門＆待ち伏せ柱＋実際の開口部の翡翠矢印
  const gateRows = new Map()
  for (const b of c.obstacles) {
    const a = assembly()
    const w = b.w * 2, h = b.h, l = b.l * 2
    if (b.type === 'ninjaPillar') {
      a.box(lacquer, 0, h / 2, 0, w, h, l)
      a.box(vermilion, 0, h * .85, 0, w + .5, 1.1, l + .5)
      a.box(shoji, 0, h * .45, l / 2 + .06, w * .72, h * .5, .14)
      a.starBlade(steel, 0, h * .48, l / 2 + .32, 1.6, .25)
    } else if (b.type === 'keepWall') {
      a.box(lacquer, 0, h / 2, 0, w, h, l)
      a.box(wood, 0, h * .5, 0, w + .3, .9, l)
      a.box(vermilion, 0, h - .7, 0, w + .35, .65, l)
    } else {
      const isKeep = b.type.startsWith('keep')
      const bodyCol = isKeep ? lacquer : b.type === 'castleWall' ? slate : wood
      const roofCol = b.type === 'finishKeep' ? gold : vermilion
      a.box(bodyCol, 0, h / 2, 0, w, h, l)
      a.box(roofCol, 0, h - .5, 0, w + .5, .9, l + .5)
      if (w >= 6) {
        for (let x = -w / 2 + 3.0; x <= w / 2 - 3.0; x += 6.0) {
          a.box(shoji, x, Math.min(h - 2.3, 4.8), l / 2 + .07, 2.5, Math.min(h - 3.5, 4.6), .12)
          a.box(wood, x, Math.min(h - 2.3, 4.8), l / 2 + .14, 2.5, .18, .08)
        }
      }
    }
    place(a.bake(), b.x, b.d, 0, b.w)
    if (!['ninjaPillar', 'keepWall'].includes(b.type)) {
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
          a.beam(jade, x - 1.55 * j, 3.2 + k * .75, 0, x - .85 * j, 3.2, 0, .27)
          a.beam(jade, x - 2.3 * j, 3.2 + k * .75, 0, x - 1.55 * j, 3.2, 0, .27)
        }
      }
    }
    if (has) place(a.bake(), 0, d - 2.2, 0, 26)
  }

  // 2. 開幕の巨大朱塗り鳥居＆天守門（68m）
  {
    const gate = assembly()
    gate.box(vermilion, 0, 20.5, 0, 48, 2.4, 3.2)
    gate.box(ink, 0, 22.4, 0, 52, 1.5, 4.0)
    gate.box(gold, -23, 24.2, 0, 2.4, 3.4, 1.6, .35)
    gate.box(gold, 23, 24.2, 0, 2.4, 3.4, 1.6, -.35)
    sign(gate, 'NINJA', 15.0, 1.2, .95, gold)
    place(gate.bake(), 0, 68, 0, 26)

    const spinStar = assembly()
    spinStar.starBlade(steel, 0, 0, 0, 8.5, .85)
    const st = place(spinStar.bake(), 0, 68, 29, 14)
    anim.push((t) => { st.rotation.z = -t * 1.1 })
  }

  // 3. ランドマーク：回転大手裏剣櫓（226m, 654m, 1824m, 2106m）
  for (const d of [226, 654, 1824, 2106]) {
    const s1 = assembly()
    s1.starBlade(steel, 0, 0, 0, 11, .9)
    const m1 = place(s1.bake(), -28, d, 24, 18)

    const s2 = assembly()
    s2.starBlade(gold, 0, 0, 0, 9.5, .85)
    const m2 = place(s2.bake(), 28, d, 24, 18)

    const dir = d % 4 === 0 ? 1 : -1
    anim.push((t) => { m1.rotation.z = t * .9 * dir; m2.rotation.z = -t * 1.1 * dir })
  }

  // 4. からくり本丸回廊（1,052m〜1,550m）
  {
    const entry = assembly()
    sign(entry, 'KEEP', 17.5, 1.2, .95, lantern)
    entry.box(vermilion, 0, 22, 0, 52, 2.2, 3.2)
    entry.box(gold, -22, 24, 0, 2.4, 3.5, 1.8, .35)
    entry.box(gold, 22, 24, 0, 2.4, 3.5, 1.8, -.35)
    place(entry.bake(), 0, 1052, 0, 26)
  }
  for (let d = 1090; d <= 1510; d += 70) {
    const span = assembly()
    span.box(lacquer, 0, 16.8, 0, 54, 1.5, 1.9)
    span.beam(vermilion, -26, 11, 0, -10, 16.8, 0, .9)
    span.beam(vermilion, 26, 11, 0, 10, 16.8, 0, .9)
    for (const bx of [-13, 0, 13]) {
      span.round(lantern, bx, 13.8, 0, 2.0, 2.8, 2.0)
      span.box(ink, bx, 15.3, 0, 1.8, .35, 1.8)
    }
    place(span.bake(), 0, d, 0, 26)
  }

  // 5. ジャンプ台（朱塗り×金）
  for (const [d, x, w] of c.jumps) {
    const r = assembly()
    const rw = w * 2
    r.box(vermilion, 0, .42, 0, rw, .84, 5.2, 0, .24)
    for (let i = -1; i <= 1; i += 2) r.box(gold, i * (rw / 2 - .2), .9, -.4, .35, 1.5, 5.4)
    r.box(shoji, 0, .92, .4, rw * .7, .12, 1.2, 0, .24)
    place(r.bake(), x, d, 0, w + 2)
  }

  // 6. 沿道の天守櫓＆夜桜シルエット
  for (let d = 96; d < c.goal - 90; d += lite ? 150 : 94) {
    if (d > 1030 && d < 1570) continue
    for (const side of [-1, 1]) {
      const t = assembly()
      const h = 15 + ((d * 7) % 10)
      t.box(slate, 0, h / 2, 0, 8.2, h, 8.2)
      t.box(ink, 0, h + .8, 0, 11.4, 1.2, 11.4)
      t.peak(slate, 0, h + 5.2, 0, 9.6, 8.2, 9.6)
      t.box(gold, 0, h + 9.5, 0, 2.2, 1.6, .8)
      t.box(shoji, 0, h * .6, 4.2, 3.2, 2.4, .16)
      place(t.bake(), side * 46.5, d, -1.2, 13)
    }
  }

  // 7. ゴール天守閣大門（2,550m）
  {
    const end = assembly()
    for (const j of [-1, 1]) {
      end.round(vermilion, j * 12, 9.5, 0, 2.1, 21, 2.1)
      end.box(ink, j * 12, 20.5, 0, 7.5, 1.4, 5.0)
      end.box(gold, j * 12, 22.8, 0, 2.6, 3.4, 1.4, j * -.3)
    }
    for (let i = -12; i < 12; i++) {
      for (const j of [0, 1, 2]) end.box((i + j) % 2 === 0 ? white : ink, i + .5, j + 10.5, 0, 1, 1, .45)
    }
    sign(end, 'GOAL', 15.2, .65, 1.05, gold)
    place(end.bake(), 0, c.goal, 0, 16, 14)
    for (let i = 0; i < 4; i++) {
      const stripe = assembly()
      for (let j = -16; j < 16; j++) stripe.box((j + i) % 2 === 0 ? white : ink, j + .5, 0, 0, 1, .05, 1)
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

// 動く忍者ギミック（shuriken / scroll / kagemusha / palanquin）
export function castleTraffic(T, c, lite, reduced) {
  const { assembly, release } = builder(T, lite)
  const node = new T.Group()
  const runners = []

  function makeVehicle(type, a) {
    const m = assembly()
    if (type === 'shuriken') {
      m.starBlade(steel, 0, 2.2, 0, 2.5, .85)
    } else if (type === 'scroll') {
      const w = a.w * 1.9
      m.round(vermilion, 0, 1.9, 0, 2.6, w, 2.6, Math.PI / 2)
      m.round(gold, -w * .52, 1.9, 0, 3.1, .6, 3.1, Math.PI / 2)
      m.round(gold, w * .52, 1.9, 0, 3.1, .6, 3.1, Math.PI / 2)
      m.box(shoji, 0, 1.9, 1.35, w * .72, 1.6, .14)
    } else if (type === 'kagemusha') {
      m.box(ink, 0, 1.6, 0, 3.2, 2.8, 1.9)
      m.box(vermilion, 0, 2.0, .98, 2.6, .65, .14)
      m.box(ink, 0, 3.3, 0, 2.4, 1.2, 1.8)
      m.box(gold, 0, 4.1, .7, 3.4, .55, .25, .15)
      m.box(gold, 0, 4.1, .7, 3.4, .55, .25, -.15)
    } else {
      // palanquin（大名籠）
      const w = a.w * 1.95
      m.box(lacquer, 0, 1.55, 0, w, 2.4, a.l * 1.8)
      m.box(gold, 0, 2.95, 0, w + .3, .45, a.l * 1.9)
      m.box(vermilion, 0, .55, 0, w + .2, .55, a.l * 1.9)
      for (let x = -w * .36; x <= w * .36; x += w * .18) {
        m.box(shoji, x, 1.85, a.l * .92, 1.4, 1.15, .15)
      }
      for (const x of [-w * .3, 0, w * .3]) m.round(lantern, x, 3.6, 0, 1.0, 1.1, 1.0)
    }
    return m.bake()
  }

  for (const a of c.traffic) {
    const track = assembly()
    track.box(ink, 0, .06, 0, 88, .12, a.l * 2.15)
    for (const z of [-a.l * .78, a.l * .78]) track.box(vermilion, 0, .15, z, 88, .14, .22)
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
            if (!reduced && r.a.type === 'shuriken') o.rotation.z = -x * .55
          }
        })
      }
    },
    dispose() { release() }
  }
}
