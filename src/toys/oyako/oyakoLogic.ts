// ぽんぽん ラリー の純粋ロジック（勝敗ゼロ・放物線Z高さ・1バウンド輪・ドレミほしリング・スイートスポット）
import type { PlaySpeed } from '../../core/storage'

export type OyakoMode = 'coop' | 'solo'

export interface OyakoSpeedConfig {
  baseVy: number
  maxBonusVy: number
  rampPerHit: number
  maxVx: number
  hitRange: number
  assistRate: number
  bounceCueSec: number
  resetVy: number
}

export const OYAKO_SPEED_CONFIG: Record<PlaySpeed, OyakoSpeedConfig> = {
  slow: { baseVy: 0.155, maxBonusVy: 0.02, rampPerHit: 0.002, maxVx: 0.12, hitRange: 0.27, assistRate: 2.3, bounceCueSec: 0.56, resetVy: 0.15 },
  normal: { baseVy: 0.21, maxBonusVy: 0.045, rampPerHit: 0.005, maxVx: 0.17, hitRange: 0.24, assistRate: 1.8, bounceCueSec: 0.42, resetVy: 0.2 },
  fast: { baseVy: 0.28, maxBonusVy: 0.07, rampPerHit: 0.008, maxVx: 0.22, hitRange: 0.21, assistRate: 1.2, bounceCueSec: 0.32, resetVy: 0.26 },
}

export interface BounceRing {
  id: number
  x: number
  y: number
  age: number
}

export interface StarTarget {
  x: number
  y: number
  note: number
}

export interface OyakoState {
  mode: OyakoMode
  speed: PlaySpeed
  count: number
  best: number
  stars: number
  star: StarTarget
  ballX: number
  ballY: number
  /** 0 = 地面 〜 1 = 放物線の頂点 */
  ballZ: number
  vx: number
  vy: number
  turn: 'top' | 'bottom'
  celebrate: null | 'five' | 'ten' | 'miss' | 'nice'
  celebrateTimer: number
  topX: number
  bottomX: number
  topBoost: number
  bottomBoost: number
  topSwing: number
  bottomSwing: number
  topGut: number
  bottomGut: number
  netWave: number
  bounceRings: BounceRing[]
  ringSeq: number
  hitStop: number
  bounceCue: number
}

export function createOyakoState(mode: OyakoMode = 'solo', best = 0, speed: PlaySpeed = 'slow'): OyakoState {
  const cfg = OYAKO_SPEED_CONFIG[speed]
  return {
    mode,
    speed,
    count: 0,
    best,
    stars: 0,
    star: { x: 0.64, y: 0.44, note: 0 },
    ballX: 0.5,
    ballY: 0.34,
    ballZ: 0.55,
    vx: 0.065,
    vy: cfg.baseVy,
    turn: 'bottom',
    celebrate: null,
    celebrateTimer: 0,
    topX: 0.5,
    bottomX: 0.5,
    topBoost: 0,
    bottomBoost: 0,
    topSwing: 0,
    bottomSwing: 0,
    topGut: 0,
    bottomGut: 0,
    netWave: 0,
    bounceRings: [],
    ringSeq: 0,
    hitStop: 0,
    bounceCue: 0,
  }
}

export interface OyakoStepEvent {
  type: 'bounce_hit' | 'five' | 'ten' | 'gentle_reset' | 'net_cross' | 'court_bounce' | 'star_hit' | 'star_fever'
  side?: 'top' | 'bottom'
  note?: number
  nice?: boolean
}

export function stepOyako(state: OyakoState, dtSec: number): { next: OyakoState; events: OyakoStepEvent[] } {
  const dt = Math.min(0.05, Math.max(0, dtSec))
  const cfg = OYAKO_SPEED_CONFIG[state.speed]
  const events: OyakoStepEvent[] = []
  const s: OyakoState = {
    ...state,
    bounceRings: state.bounceRings
      .map((r) => ({ ...r, age: r.age + dt }))
      .filter((r) => r.age < 0.7),
  }

  s.topSwing *= Math.pow(0.02, dt)
  s.bottomSwing *= Math.pow(0.02, dt)
  s.topGut *= Math.pow(0.01, dt)
  s.bottomGut *= Math.pow(0.01, dt)
  s.netWave *= Math.pow(0.04, dt)
  s.topBoost = Math.max(0, s.topBoost - dt)
  s.bottomBoost = Math.max(0, s.bottomBoost - dt)
  s.bounceCue = Math.max(0, s.bounceCue - dt)

  if (s.celebrateTimer > 0) {
    s.celebrateTimer = Math.max(0, s.celebrateTimer - dt)
    if (s.celebrateTimer === 0) s.celebrate = null
  }

  // スイートスポット打球時の極短ヒットストップ（38msの食いつき快感）
  if (s.hitStop > 0) {
    s.hitStop = Math.max(0, s.hitStop - dt)
    return { next: s, events }
  }

  if (s.mode === 'solo') {
    s.topX += (s.ballX - s.topX) * Math.min(1, dt * 6.5)
  }

  // やさしい誘導アシスト：受け手のラケットがある程度近ければほんのり寄せてあげる
  if (s.vy > 0 && s.ballY > 0.56 && Math.abs(s.ballX - s.bottomX) < cfg.hitRange + 0.02) {
    s.ballX += (s.bottomX - s.ballX) * Math.min(1, dt * cfg.assistRate)
  } else if (s.mode === 'coop' && s.vy < 0 && s.ballY < 0.44 && Math.abs(s.ballX - s.topX) < cfg.hitRange + 0.02) {
    s.ballX += (s.topX - s.ballX) * Math.min(1, dt * cfg.assistRate)
  }

  const prevY = s.ballY
  s.ballX += s.vx * dt
  s.ballY += s.vy * dt

  // 放物線Z高さ（ネット通過で高く、両端バウンド地点 dist=0.22 で地面=0 にぴったり一致）
  const distFromNet = Math.abs(s.ballY - 0.5)
  if (distFromNet <= 0.22) {
    const u = distFromNet / 0.22
    s.ballZ = Math.max(0, 0.92 * (1 - u * u))
  } else {
    s.ballZ = Math.min(0.45, (distFromNet - 0.22) * 3.2)
  }

  // ネット通過揺れ
  if ((prevY < 0.5 && s.ballY >= 0.5) || (prevY > 0.5 && s.ballY <= 0.5)) {
    s.netWave = s.vy > 0 ? 0.9 : -0.9
    events.push({ type: 'net_cross' })
  }

  // 1バウンドチョーク輪（ballZ=0 と同一地点 0.72 / 0.28 で発火）
  if ((prevY < 0.72 && s.ballY >= 0.72 && s.vy > 0) || (prevY > 0.28 && s.ballY <= 0.28 && s.vy < 0)) {
    s.ringSeq += 1
    s.bounceCue = cfg.bounceCueSec
    s.bounceRings = [...s.bounceRings, { id: s.ringSeq, x: s.ballX, y: s.vy > 0 ? 0.72 : 0.28, age: 0 }]
    events.push({ type: 'court_bounce' })
  }

  // ドレミのほしリング通過判定
  if (Math.hypot(s.ballX - s.star.x, s.ballY - s.star.y) <= 0.115) {
    events.push({ type: 'star_hit', note: s.star.note })
    s.stars += 1
    if (s.stars > 0 && s.stars % 5 === 0) {
      events.push({ type: 'star_fever', note: s.stars })
    }
    s.star = {
      x: 0.24 + ((s.stars * 37) % 52) / 100,
      y: s.vy < 0 ? 0.42 : 0.58,
      note: (s.star.note + 1) % 8,
    }
  }

  if (s.ballX < 0.12) {
    s.ballX = 0.12
    s.vx = Math.abs(s.vx)
  } else if (s.ballX > 0.88) {
    s.ballX = 0.88
    s.vx = -Math.abs(s.vx)
  }

  const speed = cfg.baseVy + Math.min(cfg.maxBonusVy, s.count * cfg.rampPerHit)

  // こども側（下）のラケット接触
  if (s.vy > 0 && s.ballY >= 0.8 && s.ballY <= 0.91) {
    const hitRange = cfg.hitRange
    if (Math.abs(s.ballX - s.bottomX) <= hitRange) {
      const nice = s.bottomBoost > 0 || Math.abs(s.ballX - s.bottomX) < 0.055
      s.ballY = 0.8
      s.vy = -speed
      s.vx = Math.max(-cfg.maxVx, Math.min(cfg.maxVx, (s.ballX - s.bottomX) * 0.56 + (Math.random() - 0.5) * 0.04))
      s.turn = 'top'
      s.count += 1
      s.best = Math.max(s.best, s.count)
      s.bottomSwing = 26
      s.bottomGut = 1
      s.bottomBoost = 0
      events.push({ type: 'bounce_hit', side: 'bottom', nice })
      if (s.count === 5) {
        s.celebrate = 'five'
        s.celebrateTimer = 1.6
        events.push({ type: 'five' })
      } else if (s.count === 10 || (s.count > 10 && s.count % 10 === 0)) {
        s.celebrate = 'ten'
        s.celebrateTimer = 1.9
        events.push({ type: 'ten' })
      } else if (nice) {
        s.celebrate = 'nice'
        s.celebrateTimer = 0.55
        s.hitStop = 0.038
      }
      return { next: s, events }
    }
  }

  // おうちの人側（上）のラケット接触
  if (s.vy < 0 && s.ballY <= 0.2 && s.ballY >= 0.09) {
    const hitRange = s.mode === 'solo' ? 0.38 : cfg.hitRange
    if (Math.abs(s.ballX - s.topX) <= hitRange) {
      const nice = s.mode === 'coop' && (s.topBoost > 0 || Math.abs(s.ballX - s.topX) < 0.055)
      s.ballY = 0.2
      s.vy = speed
      s.vx = Math.max(-cfg.maxVx, Math.min(cfg.maxVx, (s.ballX - s.topX) * 0.56 + (Math.random() - 0.5) * 0.04))
      s.turn = 'bottom'
      s.count += 1
      s.best = Math.max(s.best, s.count)
      s.topSwing = 26
      s.topGut = 1
      s.topBoost = 0
      events.push({ type: 'bounce_hit', side: 'top', nice })
      if (s.count === 5) {
        s.celebrate = 'five'
        s.celebrateTimer = 1.6
        events.push({ type: 'five' })
      } else if (s.count === 10 || (s.count > 10 && s.count % 10 === 0)) {
        s.celebrate = 'ten'
        s.celebrateTimer = 1.9
        events.push({ type: 'ten' })
      }
      return { next: s, events }
    }
  }

  if (s.ballY > 1.02 || s.ballY < -0.02) {
    s.count = 0
    s.ballX = 0.5
    s.ballY = 0.36
    s.ballZ = 0.55
    s.vx = (Math.random() > 0.5 ? 1 : -1) * Math.min(0.08, cfg.maxVx * 0.65)
    s.vy = cfg.resetVy
    s.turn = 'bottom'
    s.celebrate = 'miss'
    s.celebrateTimer = 1.0
    events.push({ type: 'gentle_reset' })
  }

  return { next: s, events }
}
