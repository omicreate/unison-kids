// いろ・かず かごぽん！ の純粋ロジック（2いろ / 3いろ / おつかい指定数・数くらべ勝者保証・キャスターカゴ）
import type { PlaySpeed } from '../../core/storage'

export type BasketColor = 'white' | 'yellow' | 'coral'
export type KagoStage = 1 | 2 | 3

export const KAGO_TOSS_MS: Record<PlaySpeed, number> = {
  slow: 540,
  normal: 400,
  fast: 280,
}

export interface KagoBall {
  id: number
  color: BasketColor
  /** 0..100 コート上の待機位置 */
  slotX: number
  slotY: number
}

export interface KagoState {
  stage: KagoStage
  colors: BasketColor[]
  total: number
  quotas: Record<BasketColor, number>
  active: KagoBall[]
  waiting: KagoBall[]
  collected: BasketColor[]
  baskets: Record<BasketColor, BasketColor[]>
  hintColor: BasketColor | null
  done: boolean
}

export const KAGO_TOTAL = 10

const SLOTS: [number, number][] = [
  [24, 52],
  [50, 42],
  [76, 52],
]

function shuffleWithSeed<T>(arr: T[], seed: number): T[] {
  const out = [...arr]
  let s = seed >>> 0
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 0xffffffff
  }
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

const OTSUKAI_RECIPES: Record<BasketColor, number>[] = [
  { white: 5, yellow: 3, coral: 2 },
  { white: 2, yellow: 5, coral: 3 },
  { white: 3, yellow: 2, coral: 5 },
  { white: 5, yellow: 4, coral: 1 },
  { white: 1, yellow: 5, coral: 4 },
  { white: 4, yellow: 1, coral: 5 },
]

export function createKagoState(stage: KagoStage = 1, seed = 1): KagoState {
  const colors: BasketColor[] = stage === 1 ? ['white', 'yellow'] : ['white', 'yellow', 'coral']
  const recipeIdx = ((seed % OTSUKAI_RECIPES.length) + OTSUKAI_RECIPES.length) % OTSUKAI_RECIPES.length
  const quotas: Record<BasketColor, number> =
    stage === 1
      ? seed % 2 === 0
        ? { white: 4, yellow: 6, coral: 0 }
        : { white: 6, yellow: 4, coral: 0 }
      : stage === 2
        ? seed % 3 === 0
          ? { white: 3, yellow: 5, coral: 2 }
          : seed % 3 === 1
            ? { white: 5, yellow: 3, coral: 2 }
            : { white: 2, yellow: 3, coral: 5 }
        : OTSUKAI_RECIPES[recipeIdx]

  // 先頭は各色が必ず1球ずつ出るようにして、残りをシャッフル
  const pool: BasketColor[] = []
  for (const c of colors) {
    const remaining = Math.max(0, quotas[c] - 1)
    for (let i = 0; i < remaining; i += 1) pool.push(c)
  }
  const orderedColors: BasketColor[] = [...colors, ...shuffleWithSeed(pool, seed)]

  const all: KagoBall[] = orderedColors.map((color, i) => {
    const [slotX, slotY] = SLOTS[i % SLOTS.length]
    return { id: i + 1, color, slotX, slotY }
  })

  return {
    stage,
    colors,
    total: KAGO_TOTAL,
    quotas,
    active: all.slice(0, 3),
    waiting: all.slice(3),
    collected: [],
    baskets: { white: [], yellow: [], coral: [] },
    hintColor: null,
    done: false,
  }
}

export function currentBall(state: KagoState): KagoBall | null {
  return state.active[0] ?? null
}

export interface KagoStepResult {
  next: KagoState
  event: 'sorted' | 'five' | 'done' | 'gentle_hint' | 'noop'
  color?: BasketColor
  ball?: KagoBall
}

/** 指定のボールID（または先頭球）をカゴへ入れる（エラーレス） */
export function putBallInBasket(state: KagoState, chosenBasket: BasketColor, ballId?: number): KagoStepResult {
  if (state.done || state.active.length === 0) return { next: state, event: 'noop' }
  const ball =
    ballId != null
      ? state.active.find((b) => b.id === ballId)
      : state.active.find((b) => b.color === chosenBasket) ?? state.active[0]
  if (!ball) return { next: state, event: 'noop' }

  const basketFull = state.stage === 3 && state.baskets[chosenBasket].length >= state.quotas[chosenBasket]
  if (chosenBasket !== ball.color || basketFull) {
    return { next: { ...state, hintColor: ball.color }, event: 'gentle_hint', color: ball.color, ball }
  }

  const remainingActive = state.active.filter((b) => b.id !== ball.id)
  const refill = state.waiting[0]
  const nextActive = refill ? [...remainingActive, { ...refill, slotX: ball.slotX, slotY: ball.slotY }] : remainingActive
  const nextWaiting = refill ? state.waiting.slice(1) : state.waiting
  const collected = [...state.collected, ball.color]
  const baskets = {
    ...state.baskets,
    [ball.color]: [...state.baskets[ball.color], ball.color],
  }
  const done = nextActive.length === 0 && nextWaiting.length === 0
  const event = done ? 'done' : collected.length === 5 ? 'five' : 'sorted'
  return {
    next: { ...state, active: nextActive, waiting: nextWaiting, collected, baskets, hintColor: null, done },
    event,
    color: ball.color,
    ball,
  }
}

export function putInBasket(state: KagoState, chosenBasket: BasketColor): KagoStepResult {
  const first = state.active[0]
  if (!first) return { next: state, event: 'noop' }
  return putBallInBasket(state, chosenBasket, first.id)
}
