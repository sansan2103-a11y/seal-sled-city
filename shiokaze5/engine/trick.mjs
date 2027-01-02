// Physics, dynamic platform support, hazards and HUD guidance for
// Stage 24 (磁力工場) and Stage 25 (崩れる砂時計・ガラス回廊).
// Shared between physics simulation and 3D rendering so hitboxes and visuals match to 0.000m.

export function coilPolarity(coil, tick, isUra = false) {
  if (!coil.flip) return coil.pol
  const period = coil.flip / (isUra ? 1.14 : 1)
  const t = (tick / 120 + (coil.phase || 0)) % period
  return t < period * 0.5 ? coil.pol : -coil.pol
}

export function coilWarning(coil, tick, isUra = false) {
  if (!coil.flip) return 0
  const period = coil.flip / (isUra ? 1.14 : 1)
  const half = period * 0.5
  const u = ((tick / 120 + (coil.phase || 0)) % half) / half
  return u > 0.78 ? (u - 0.78) / 0.22 : 0
}

export function shutterSpan(sh, tick, isUra = false) {
  const speed = sh.omega * (isUra ? 1.16 : 1)
  const cx = sh.x0 + Math.sin((tick / 120) * speed + (sh.phase || 0)) * sh.amp
  const hw = sh.hw * (isUra ? 0.90 : 1)
  return [cx - hw, cx + hw, cx, hw]
}

export function magnetForce(c, r) {
  const mag = c.magnet
  if (!mag) return 0
  let force = 0
  const uraMult = c.isUra ? 1.15 : 1
  for (const coil of mag.coils) {
    const dd = Math.abs(r.d - coil.d)
    if (dd >= coil.len) continue
    const env = Math.cos((dd / coil.len) * Math.PI * 0.5)
    const pol = coilPolarity(coil, r.tick, c.isUra)
    // pol > 0 = RED (attracts toward coil.side), pol < 0 = BLUE (repels away from coil.side)
    const distFromCoil = Math.max(4, Math.abs(r.x - coil.x))
    const prox = Math.min(1.35, 18 / distFromCoil)
    const dir = coil.side * pol // +1 pulls right, -1 pulls left
    force += dir * coil.power * env * prox * uraMult
  }
  return force
}

export function magnetSupport(c, r) {
  const mag = c.magnet
  if (!mag) return false
  for (const sh of mag.shutters) {
    if (r.d >= sh.d0 && r.d < sh.d1) {
      const [lo, hi] = shutterSpan(sh, r.tick, c.isUra)
      if (r.x >= lo && r.x <= hi) return true
    }
  }
  return false
}

// Stage 25: Hourglass alternating phase panels + cracking/shattering fragile glass + mirror steering reversal.
export function phaseState(panel, tick, isUra = false) {
  const period = panel.period / (isUra ? 1.12 : 1)
  const raw = ((tick / 120 + (panel.phase || 0)) % period + period) % period
  const u = (raw / period + (panel.group === 1 ? 0.5 : 0)) % 1
  // Symmetric phase cycle: solid for 0.68 of period (0.18 overlap with opposite side while warning!)
  const solid = u < 0.68
  const warn = solid && u > 0.48 ? (u - 0.48) / 0.20 : 0
  return { solid, warn: Math.min(1, Math.max(0, warn)) }
}

export function mirrorInverted(c, d) {
  const gl = c.glass
  if (!gl) return false
  return gl.mirrors.some(([a, b]) => d >= a && d <= b)
}

export function glassSupport(c, r) {
  const gl = c.glass
  if (!gl) return false
  const shrink = c.isUra ? 0.45 : 0
  for (const p of gl.phases) {
    if (r.d >= p.d0 && r.d < p.d1) {
      if (r.x >= p.l + shrink && r.x <= p.r - shrink) {
        if (phaseState(p, r.tick, c.isUra).solid) return true
      }
    }
  }
  for (const f of gl.fragiles) {
    if (r.d >= f.d0 && r.d < f.d1) {
      if (r.x >= f.l + shrink && r.x <= f.r - shrink) {
        if (!r.shattered?.has(f.id)) return true
      }
    }
  }
  return false
}

export function updateFragiles(c, r, dt, emit) {
  const gl = c.glass
  if (!gl || r.air) return
  if (!r.cracks) r.cracks = new Map()
  if (!r.shattered) r.shattered = new Set()
  const shrink = c.isUra ? 0.45 : 0
  const holdMult = c.isUra ? 0.82 : 1
  const onStatic = c.hasFloor ? c.hasFloor(r.d, r.x) : false
  for (const f of gl.fragiles) {
    if (r.shattered.has(f.id)) continue
    const onIt = !onStatic && r.d >= f.d0 && r.d < f.d1 && r.x >= f.l + shrink && r.x <= f.r - shrink
    const prev = r.cracks.get(f.id) || 0
    if (onIt) {
      if (prev === 0) emit('bump', r, f)
      const next = prev + dt
      r.cracks.set(f.id, next)
      if (next >= f.hold * holdMult) {
        r.shattered.add(f.id)
        emit('shatter', r, f)
      }
    } else if (prev > 0) {
      // Once stepped on, a crack keeps propagating quickly until it shatters behind the sled!
      const next = prev + dt * 1.4
      r.cracks.set(f.id, next)
      if (next >= f.hold * holdMult) {
        r.shattered.add(f.id)
      }
    }
  }
}

export function trickAdvice(c, r) {
  if (c.magnet) {
    for (const [a, b, , shift] of c.magnet.gaps) {
      if (r.d > a - 85 && r.d < b + 8) {
        const target = shift > 0 ? '右寄り ↗' : shift < 0 ? '左寄り ↖' : '正面 ↑'
        return (r.d < a - 5 ? '赤い台まで ' + Math.ceil(a - 5 - r.d) + 'm　' : '') + '着地は' + target
      }
    }
    for (const sh of c.magnet.shutters) {
      if (r.d > sh.d0 - 95 && r.d < sh.d1) {
        const [, , cx] = shutterSpan(sh, r.tick, c.isUra)
        const dir = cx > r.x + 2 ? '右 →' : cx < r.x - 2 ? '← 左' : '正面 ↑'
        return '🧲 可動橋 ' + dir + (r.d < sh.d0 ? '　あと' + Math.ceil(sh.d0 - r.d) + 'm' : '')
      }
    }
    for (const coil of c.magnet.coils) {
      if (r.d > coil.d - coil.len - 45 && r.d < coil.d + coil.len) {
        const pol = coilPolarity(coil, r.tick, c.isUra)
        const pullDir = coil.side * pol
        const tag = pol > 0 ? '🔴 吸引' : '🔵 反発'
        const flip = coil.flip ? '（反転）' : ''
        return tag + flip + (pullDir > 0 ? ' → 右へ引かれる！左へ当て舵' : ' ← 左へ引かれる！右へ当て舵')
      }
    }
    return ''
  }
  if (c.glass) {
    for (const [a, b] of c.glass.mirrors) {
      if (r.d >= a && r.d <= b) return '🪞 左右反転中！ 逆へハンドル（あと' + Math.ceil(b - r.d) + 'm）'
      if (r.d > a - 75 && r.d < a) return '🪞 まもなく左右反転ゲート！（あと' + Math.ceil(a - r.d) + 'm）'
    }
    for (const [a, b, , shift] of c.glass.gaps) {
      if (r.d > a - 85 && r.d < b + 8) {
        const target = shift > 0 ? '右寄り ↗' : shift < 0 ? '左寄り ↖' : '正面 ↑'
        return (r.d < a - 5 ? '赤い台まで ' + Math.ceil(a - 5 - r.d) + 'm　' : '') + '着地は' + target
      }
    }
    for (const p of c.glass.phases) {
      if (r.d > p.d0 - 80 && r.d < p.d1) {
        const st = phaseState(p, r.tick, c.isUra)
        if (st.solid && p.group === 0) return '⏳ 点滅ガラス：水色ルート実体中' + (st.warn > 0.2 ? '（もうすぐ消滅！）' : '')
      }
    }
    for (const f of c.glass.fragiles) {
      if (r.d > f.d0 - 65 && r.d < f.d1) return '⚠ 琥珀ガラスは踏むと割れる！止まらず駆け抜けろ'
    }
    return ''
  }
  return ''
}

export function trickFallTip(c, r) {
  if (c.magnet) {
    for (const sh of c.magnet.shutters) {
      if (r.d >= sh.d0 - 10 && r.d <= sh.d1 + 25) return '動くスライド橋の位置を遠くから見て、橋の移動先へ早めに合わせよう'
    }
    for (const [a, b, , shift] of c.magnet.gaps) {
      if (r.d > a - 6 && r.d < b + 42) return shift ? '赤い台から跳んだら空中で' + (shift > 0 ? '右' : '左') + 'へ微調整しよう' : '赤い台の中央からまっすぐ跳ぼう'
    }
    for (const coil of c.magnet.coils) {
      if (Math.abs(r.d - coil.d) < coil.len + 24) return '赤いコイルは引き寄せ、青いコイルは弾き返すよ！光る色の向きと逆へ当て舵しよう'
    }
    return '磁力コイルの赤い吸引・青い反発と、先のスライド橋の位置を先読みしよう'
  }
  if (c.glass) {
    for (const [a, b] of c.glass.mirrors) {
      if (r.d >= a - 10 && r.d <= b + 20) return '紫の鏡ゲート〜金の解除リングの間は左右が逆！曲がりたい向きと逆に指を動かそう'
    }
    for (const f of c.glass.fragiles) {
      if (r.d >= f.d0 - 5 && r.d <= f.d1 + 15) return '琥珀のひび割れガラスは踏むとすぐ砕けるよ！安全ガラス側かジャンプへ素早く移ろう'
    }
    for (const p of c.glass.phases) {
      if (r.d >= p.d0 - 10 && r.d <= p.d1 + 15) return '点滅する砂時計ガラスは激しく光ったら消える合図！実体化している側（水色/ピンク）へ移ろう'
    }
    return 'ガラス橋の曲がりと、点滅・ひび割れ・鏡ゲートの合図を先読みしよう'
  }
  return ''
}
