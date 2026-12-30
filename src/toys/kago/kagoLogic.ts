// いろ・かず かごぽん！ の純粋ロジック（2ステージ：公認2色 / 3色、最大3球同時表示、キャスターカゴに本当に溜まる）
export type BasketColor = 'white' | 'yellow' | 'coral'
export type KagoStage = 1 | 2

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

export function createKagoState(stage: KagoStage = 1, seed = 1): KagoState {
  const colors: BasketColor[] = stage === 2 ? ['white', 'yellow', 'coral'] : ['white', 'yellow']
  const all: KagoBall[] = []
  let s = seed
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 0xffffffff
  }
  for (let i = 0; i < KAGO_TOTAL; i += 1) {
    const color = i < colors.length ? colors[i] : colors[Math.floor(rand() * colors.length)]
    const [slotX, slotY] = SLOTS[i % SLOTS.length]
    all.push({ id: i + 1, color, slotX, slotY })
  }
  return {
    stage,
    colors,
    total: KAGO_TOTAL,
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
  const ball = ballId != null ? state.active.find((b) => b.id === ballId) : state.active.find((b) => b.color === chosenBasket) ?? state.active[0]
  if (!ball) return { next: state, event: 'noop' }

  if (chosenBasket !== ball.color) {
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
