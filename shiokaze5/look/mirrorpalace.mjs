// Stage 7「あべこべ鏡の宮殿」専用3Dワールド（+Z が進入してくるソリ側）
// 静的アセンブリは combine() で1ドローコールへ統合し、dispose() で完全解放。
import { combine } from './batch.mjs'

const indigo = 0x1e2248, royal = 0x2f3b78, silver = 0xdbe9ff, iceblue = 0x8be4ff,
  aqua = 0x4ef5e8, magenta = 0xf255a8, violet = 0x9b66f5, gold = 0xffd25a,
  pearl = 0xf7fbff, obsidian = 0x151830, crimson = 0xe63b60, white = 0xffffff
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
        const glow = [aqua, iceblue, magenta, gold, pearl].includes(c)
        cache.set(c, new T.MeshStandardMaterial({
          color: c,
          roughness: [silver, iceblue].includes(c) ? .18 : .42,
          metalness: [silver, royal, gold].includes(c) ? .38 : .08,
          emissive: c,
          emissiveIntensity: c === aqua ? 1.55 : c === magenta ? 1.15 : glow ? .85 : 0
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
    function ring(c, x, y, z, r, t) {
      put(new T.TorusGeometry(r, t, 6, lite ? 24 : 44), c, x, y, z, 1, 1, 1)
    }
    function bake() {
      for (const a of combine(T, root)) source.add(a)
      const m = root.children[0]
      m.geometry.computeBoundingSphere()
      return m
    }
    return { box, round, peak, gem, beam, ring, bake }
  }
  return { assembly, release() { for (const o of source) o.dispose() } }
}

const glyphs = {
  M: '1000111011101011000110001', I: '111010010010111', R: '110101110101101',
  O: '111101101101111', H: '101101111101101', A: '010101111101101',
  L: '100100100100111', G: '111100101101111'
}
function sign(a, str, y, z, s, c) {
  const width = Array.from(str).reduce((n, ch) => n + glyphs[ch].length / 5 + 1, 0) - 1
  let x = -width / 2 + .5
  a.box(obsidian, 0, y, z - .5, (width + 2.2) * s, 6.8 * s, .85)
  for (const ch of str) {
    const g = glyphs[ch], w = g.length / 5
    for (let i = 0; i < g.length; i++) {
      if (g[i] === '1') a.box(c, (x + i % w) * s, y + (2 - Math.floor(i / w)) * s, z, .88 * s, .88 * s, .32)
    }
    x += w + 1
  }
  for (const j of [-1, 1]) a.box(silver, 0, y + 3.35 * s * j, z, (width + 2.2) * s, .2, .3)
}

export function palace(T, lite, c, reduced) {
  const { assembly, release } = builder(T, lite)
  const group = new T.Group(), pieces = [], anim = []
  const place = (o, x, d, h = 0, range = 0, near = 4) => {
    o.position.set(x, c.ground(d, x) + h, -d)
    group.add(o)
    pieces.push({ o, d, range, near })
    return o
  }

  // 1. 全障壁（鏡の壁＆水晶柱）＋実際の開口部のシアン矢印
  const gateRows = new Map()
  for (const b of c.obstacles) {
    const a = assembly()
    const w = b.w * 2, h = b.h, l = b.l * 2
    if (b.type === 'prismPillar') {
      a.box(indigo, 0, h / 2, 0, w, h, l)
      a.box(silver, 0, h / 2, l / 2 + .06, w * .84, h * .82, .14)
      a.gem(magenta, 0, h + 2.2, 0, 4.6, 5.4, 4.6)
      a.box(aqua, 0, 2.5, l / 2 + .14, w * .72, .55, .14)
    } else if (b.type === 'hallWall') {
      a.box(obsidian, 0, h / 2, 0, w, h, l)
      a.box(silver, 0, h * .52, 0, w + .28, h * .65, l * .82)
      a.box(violet, 0, h - .6, 0, w + .34, .7, l)
    } else {
      const bodyCol = b.type.startsWith('hall') ? obsidian : b.type === 'crystalWall' ? royal : indigo
      const trimCol = b.type === 'finishMirror' ? gold : silver
      a.box(bodyCol, 0, h / 2, 0, w, h, l)
      a.box(trimCol, 0, h - .55, 0, w + .32, .8, l + .32)
      // 鏡パネルの装飾
      if (w >= 6) {
        for (let x = -w / 2 + 3.0; x <= w / 2 - 3.0; x += 6.0) {
          a.box(iceblue, x, Math.min(h - 2.2, 5.0), l / 2 + .07, 2.4, Math.min(h - 3.2, 5.4), .12)
          a.box(silver, x, Math.min(h - 2.2, 5.0), l / 2 + .05, 2.8, Math.min(h - 2.8, 5.8), .08)
        }
      }
    }
    place(a.bake(), b.x, b.d, 0, b.w)
    if (!['prismPillar', 'hallWall'].includes(b.type)) {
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

  // 2. 開幕の巨大クリスタルアーチ＆回転プリズム（68m）
  {
    const arch = assembly()
    arch.ring(silver, 0, 24, 0, 15, .95)
    arch.ring(aqua, 0, 24, .5, 13.5, .36)
    sign(arch, 'MIRROR', 14.5, 1.1, .92, aqua)
    place(arch.bake(), 0, 68, 0, 24)

    const crystal = assembly()
    crystal.gem(magenta, 0, 0, 0, 7.5, 12.5, 7.5)
    crystal.ring(gold, 0, 0, 0, 6.2, .35)
    const spin = place(crystal.bake(), 0, 68, 25, 16)
    anim.push((t) => { spin.rotation.y = t * .9; spin.rotation.z = Math.sin(t * 1.4) * .22 })
  }

  // 3. ランドマーク：回転水晶リング＆大プリズム塔（228m, 656m, 1684m, 1966m）
  for (const d of [228, 656, 1684, 1966]) {
    const outer = assembly()
    outer.ring(violet, 0, 0, 0, 16, .85)
    outer.ring(iceblue, 0, 0, .4, 11.5, .45)
    for (let i = 0; i < 6; i++) {
      const a = i * tau / 6
      outer.gem(i % 2 ? magenta : aqua, Math.cos(a) * 16, Math.sin(a) * 16, 0, 2.4, 3.6, 2.4)
    }
    const rMesh = place(outer.bake(), 0, d, 29, 24)
    const dir = d % 4 === 0 ? 1 : -1
    anim.push((t) => { rMesh.rotation.z = t * .32 * dir })
  }

  // 4. 鏡の回廊アーチ＆天井シャンデリア（942m〜1,400m）
  {
    const entry = assembly()
    sign(entry, 'HALL', 17.5, 1.2, .95, magenta)
    entry.gem(aqua, -21, 21, 0, 4.5, 7.5, 4.5)
    entry.gem(aqua, 21, 21, 0, 4.5, 7.5, 4.5)
    place(entry.bake(), 0, 942, 0, 26)
  }
  for (let d = 978; d <= 1368; d += 65) {
    const span = assembly()
    span.box(royal, 0, 16.8, 0, 54, 1.4, 1.8)
    span.beam(silver, -26, 11, 0, -10, 16.8, 0, .85)
    span.beam(silver, 26, 11, 0, 10, 16.8, 0, .85)
    for (const bx of [-13, 0, 13]) {
      span.gem(bx === 0 ? magenta : aqua, bx, 13.6, 0, 2.1, 3.4, 2.1)
    }
    place(span.bake(), 0, d, 0, 26)
  }

  // 5. ジャンプ台（クリスタル×マゼンタ）
  for (const [d, x, w] of c.jumps) {
    const r = assembly()
    const rw = w * 2
    r.box(crimson, 0, .42, 0, rw, .84, 5.2, 0, .24)
    for (let i = -1; i <= 1; i += 2) r.box(aqua, i * (rw / 2 - .2), .9, -.4, .35, 1.5, 5.4)
    r.box(pearl, 0, .92, .4, rw * .7, .12, 1.2, 0, .24)
    place(r.bake(), x, d, 0, w + 2)
  }

  // 6. 沿道のクリスタル尖塔シルエット
  for (let d = 96; d < c.goal - 90; d += lite ? 145 : 92) {
    if (d > 920 && d < 1420) continue
    for (const side of [-1, 1]) {
      const t = assembly()
      const h = 16 + ((d * 5) % 12)
      t.box(indigo, 0, h / 2, 0, 6.8, h, 6.8)
      t.peak(violet, 0, h + 5.2, 0, 8.2, 10.4, 8.2)
      t.gem(aqua, 0, h + 11.4, 0, 2.2, 3.4, 2.2)
      t.box(iceblue, 0, h * .55, 3.55, 2.6, h * .55, .16)
      place(t.bake(), side * 46.5, d, -1.2, 12)
    }
  }

  // 7. ゴール鏡宮アーチ（2,300m）
  {
    const end = assembly()
    for (const j of [-1, 1]) {
      end.round(royal, j * 12, 9, 0, 2.0, 20, 2.0)
      end.gem(magenta, j * 12, 20, 0, 4.4, 6.8, 4.4)
    }
    for (let i = -12; i < 12; i++) {
      for (const j of [0, 1, 2]) end.box((i + j) % 2 === 0 ? white : obsidian, i + .5, j + 10.5, 0, 1, 1, .45)
    }
    sign(end, 'GOAL', 15.2, .65, 1.05, gold)
    place(end.bake(), 0, c.goal, 0, 16, 14)
    for (let i = 0; i < 4; i++) {
      const stripe = assembly()
      for (let j = -16; j < 16; j++) stripe.box((j + i) % 2 === 0 ? white : obsidian, j + .5, 0, 0, 1, .05, 1)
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

// 動く鏡宮ギミック（prism / mirror / knight / chandelier）
export function palaceTraffic(T, c, lite, reduced) {
  const { assembly, release } = builder(T, lite)
  const node = new T.Group()
  const runners = []

  function makeVehicle(type, a) {
    const m = assembly()
    if (type === 'prism') {
      m.gem(magenta, 0, 2.1, 0, 4.6, 3.6, 2.2)
      m.ring(aqua, 0, 2.1, 0, 2.2, .25)
    } else if (type === 'mirror') {
      const w = a.w * 1.92
      m.box(royal, 0, 2.1, 0, w, 4.0, a.l * 1.7)
      m.box(silver, 0, 2.1, a.l * .88, w * .86, 3.2, .18)
      m.box(iceblue, 0, 2.1, a.l * .96, w * .76, 2.7, .12)
      m.box(gold, 0, 4.15, 0, w + .2, .3, a.l * 1.8)
    } else if (type === 'knight') {
      m.round(silver, 0, .55, 0, 4.6, 1.1, 2.6)
      m.box(royal, 0, 2.0, 0, 3.4, 2.2, 2.1)
      m.box(gold, .6, 3.3, 0, 3.2, 1.2, 1.6, -.22)
      m.gem(aqua, -.5, 3.9, 0, 1.2, 1.5, 1.2)
    } else {
      // chandelier（大シャンデリア）
      const w = a.w * 1.95
      m.box(indigo, 0, 1.5, 0, w, 2.4, a.l * 1.8)
      m.box(gold, 0, 2.9, 0, w + .2, .4, a.l * 1.85)
      for (let x = -w * .38; x <= w * .38; x += w * .19) {
        m.gem(aqua, x, 2.0, a.l * .92, 1.2, 1.8, .6)
        m.gem(magenta, x, 3.55, 0, 1.0, 1.5, 1.0)
      }
    }
    return m.bake()
  }

  for (const a of c.traffic) {
    const track = assembly()
    track.box(obsidian, 0, .06, 0, 88, .12, a.l * 2.15)
    for (const z of [-a.l * .78, a.l * .78]) track.box(iceblue, 0, .15, z, 88, .14, .22)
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
            if (!reduced && r.a.type === 'prism') o.rotation.y = t * 3.4 + i
          }
        })
      }
    },
    dispose() { release() }
  }
}
