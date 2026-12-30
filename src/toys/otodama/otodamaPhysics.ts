// ぷにぷに おとだま コート の60fps物理エンジン（音高×大きさ勾配・ぺこぺこ低反発・衝突・ネット揺れ）
import type { BallColor, BallMood } from '../../core/balls'
import type { PlaySpeed } from '../../core/storage'

export interface OtodamaSpeedConfig {
  moveMul: number
  maxFlick: number
  hopVy: number
  tapNudge: number
}

export const OTODAMA_SPEED_CONFIG: Record<PlaySpeed, OtodamaSpeedConfig> = {
  slow: { moveMul: 0.68, maxFlick: 36, hopVy: -14, tapNudge: 16 },
  normal: { moveMul: 0.88, maxFlick: 52, hopVy: -18, tapNudge: 22 },
  fast: { moveMul: 1.08, maxFlick: 72, hopVy: -22, tapNudge: 28 },
}

export interface PhysicsBall {
  id: number
  color: BallColor
  label: string
  note: number
  /** 0..100 パーセント座標 */
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  /** 0.55 = ぺこぺこ 〜 1.15 = ぷっくり */
  air: number
  mood: BallMood
  squishTimer: number
  dragging: boolean
}

export interface OtodamaEvent {
  type: 'collide' | 'net_cross' | 'wall'
  noteA: number
  noteB?: number
  x: number
  y: number
}

/** 音の高低（0=低ド 〜 7=高ド）と大きさの1対1対応（モンテッソーリ音感ベル構造） */
export function radiusForNote(note: number): number {
  return Number((11.4 - Math.max(0, Math.min(7, note)) * 0.34).toFixed(2))
}

export function createOtodamaBalls(): PhysicsBall[] {
  return [
    { id: 1, color: 'white', label: 'ド', note: 0, x: 18, y: 31, vx: 3.5, vy: -2.2, radius: radiusForNote(0), air: 1.0, mood: 'happy', squishTimer: 0, dragging: false },
    { id: 2, color: 'yellow', label: 'レ', note: 1, x: 39, y: 20, vx: -2.5, vy: 2.2, radius: radiusForNote(1), air: 1.0, mood: 'happy', squishTimer: 0, dragging: false },
    { id: 3, color: 'coral', label: 'ミ', note: 2, x: 61, y: 20, vx: 2.4, vy: 2.0, radius: radiusForNote(2), air: 1.0, mood: 'happy', squishTimer: 0, dragging: false },
    { id: 4, color: 'sky', label: 'ファ', note: 3, x: 82, y: 31, vx: -2.2, vy: -1.8, radius: radiusForNote(3), air: 0.62, mood: 'happy', squishTimer: 0, dragging: false },
    { id: 5, color: 'yellow', label: 'ソ', note: 4, x: 20, y: 65, vx: 2.6, vy: -2.4, radius: radiusForNote(4), air: 1.0, mood: 'happy', squishTimer: 0, dragging: false },
    { id: 6, color: 'coral', label: 'ラ', note: 5, x: 40, y: 76, vx: -1.8, vy: -1.8, radius: radiusForNote(5), air: 0.62, mood: 'happy', squishTimer: 0, dragging: false },
    { id: 7, color: 'sky', label: 'シ', note: 6, x: 60, y: 74, vx: 2.2, vy: -2.2, radius: radiusForNote(6), air: 1.0, mood: 'happy', squishTimer: 0, dragging: false },
    { id: 8, color: 'white', label: 'たかいド', note: 7, x: 78, y: 62, vx: -2.4, vy: -2.0, radius: radiusForNote(7), air: 1.0, mood: 'happy', squishTimer: 0, dragging: false },
  ]
}

export function stepOtodama(
  balls: PhysicsBall[],
  dtSec: number,
  speed: PlaySpeed = 'slow',
): { balls: PhysicsBall[]; events: OtodamaEvent[]; netImpulse: number } {
  const dt = Math.min(0.05, Math.max(0, dtSec))
  const cfg = OTODAMA_SPEED_CONFIG[speed]
  const events: OtodamaEvent[] = []
  let netImpulse = 0
  const next = balls.map((b) => ({ ...b }))

  for (const b of next) {
    if (b.squishTimer > 0) {
      b.squishTimer = Math.max(0, b.squishTimer - dt)
      if (b.squishTimer === 0 && b.mood === 'pop') b.mood = 'happy'
    }
    if (b.dragging) continue

    const isFlat = b.air < 0.76
    const prevY = b.y
    b.x += b.vx * dt * cfg.moveMul
    b.y += b.vy * dt * cfg.moveMul
    // 空気の抜けた球はすぐ転がり止まる（因果律の明確な体感差）
    const damp = Math.pow(isFlat ? 0.28 : 0.56, dt)
    b.vx *= damp
    b.vy *= damp

    // 中央ネットを跨ぐと揺れる
    if ((prevY < 50 && b.y >= 50) || (prevY > 50 && b.y <= 50)) {
      netImpulse += (b.vy > 0 ? 1 : -1) * Math.min(1, Math.abs(b.vy) / 50)
      events.push({ type: 'net_cross', noteA: b.note, x: b.x, y: 50 })
    }

    const minX = 12
    const maxX = 88
    const minY = 12
    const maxY = 86
    const bounce = isFlat ? 0.32 : 0.76 + b.air * 0.14
    if (b.x < minX) {
      b.x = minX
      b.vx = Math.abs(b.vx) * bounce
      b.squishTimer = 0.22
    } else if (b.x > maxX) {
      b.x = maxX
      b.vx = -Math.abs(b.vx) * bounce
      b.squishTimer = 0.22
    }
    if (b.y < minY) {
      b.y = minY
      b.vy = Math.abs(b.vy) * bounce
      b.squishTimer = 0.22
    } else if (b.y > maxY) {
      b.y = maxY
      b.vy = -Math.abs(b.vy) * bounce
      b.squishTimer = 0.22
    }

    // 右下の「くうきいれ」ボタン裏に隠れないようやさしく押し戻す
    if (b.x > 68 && b.y > 70) {
      b.vx -= 24 * dt
      b.vy -= 24 * dt
    }
  }

  // ボールどうしの弾性衝突（ぶつかると心地よい和音！）
  for (let i = 0; i < next.length; i += 1) {
    for (let j = i + 1; j < next.length; j += 1) {
      const a = next[i]
      const b = next[j]
      const dx = b.x - a.x
      const dy = (b.y - a.y) * 1.45
      const dist = Math.hypot(dx, dy)
      const minDist = (a.radius + b.radius) * 0.92
      if (dist > 0.001 && dist < minDist) {
        const nx = dx / dist
        const ny = dy / dist
        const overlap = (minDist - dist) * 0.5
        if (!a.dragging) {
          a.x -= nx * overlap
          a.y -= (ny * overlap) / 1.45
        }
        if (!b.dragging) {
          b.x += nx * overlap
          b.y += (ny * overlap) / 1.45
        }
        const relVx = b.vx - a.vx
        const relVy = b.vy - a.vy
        const relNorm = relVx * nx + relVy * ny
        if (relNorm < 0) {
          const avgBounce = a.air < 0.76 || b.air < 0.76 ? 0.55 : 0.85
          const impulse = -relNorm * avgBounce
          if (!a.dragging) {
            a.vx -= nx * impulse
            a.vy -= ny * impulse
          }
          if (!b.dragging) {
            b.vx += nx * impulse
            b.vy += ny * impulse
          }
          a.mood = 'pop'
          b.mood = 'pop'
          a.squishTimer = 0.28
          b.squishTimer = 0.28
          if (Math.abs(relNorm) > 7) {
            events.push({ type: 'collide', noteA: a.note, noteB: b.note, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
          }
        }
      }
    }
  }

  return { balls: next, events, netImpulse }
}

/** くうきいれ：一番ぺこぺこなボールに空気を入れる */
export function pumpLowestAirBall(balls: PhysicsBall[]): { balls: PhysicsBall[]; targetId: number; fullBurst: boolean; newAir: number } {
  let lowest = balls[0]
  for (const b of balls) {
    if (b.air < lowest.air) lowest = b
  }
  const newAir = Math.min(1.16, lowest.air + 0.28)
  const fullBurst = newAir >= 1.12
  const finalAir = fullBurst ? 1.0 : newAir
  const next = balls.map((b) =>
    b.id === lowest.id
      ? {
          ...b,
          air: finalAir,
          mood: (fullBurst ? 'proud' : 'pop') as BallMood,
          squishTimer: 0.4,
          vy: fullBurst ? -26 : -10,
        }
      : fullBurst
        ? { ...b, vy: b.vy - 8, mood: 'happy' as BallMood }
        : b,
  )
  return { balls: next, targetId: lowest.id, fullBurst, newAir: finalAir }
}
