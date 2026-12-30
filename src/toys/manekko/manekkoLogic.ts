// まねっこ リズム ラリー の純粋ロジック（4ラウンド・まちがえてもヒントが光るエラーレス設計）
import type { BallColor } from '../../core/balls'

export interface RhythmPad {
  id: number
  color: BallColor
  label: string
  noteIndex: number
}

export const RHYTHM_PADS: RhythmPad[] = [
  { id: 0, color: 'white', label: 'ド', noteIndex: 0 },
  { id: 1, color: 'yellow', label: 'レ', noteIndex: 1 },
  { id: 2, color: 'coral', label: 'ミ', noteIndex: 2 },
  { id: 3, color: 'sky', label: 'ファ', noteIndex: 3 },
  { id: 4, color: 'yellow', label: 'ソ', noteIndex: 4 },
  { id: 5, color: 'coral', label: 'ラ', noteIndex: 5 },
  { id: 6, color: 'sky', label: 'シ', noteIndex: 6 },
  { id: 7, color: 'white', label: 'たかいド', noteIndex: 7 },
]

export const ROUND_SEQUENCES: number[][] = [
  [0], // R1: ド (1音: しろ)
  [0, 1], // R2: ド → レ (2音: となり同士 しろ→きいろ)
  [2, 3], // R3: ミ → ファ (2音: となり同士 もも→そら)
  [5, 6, 7], // R4: ラ → シ → たかいド (3音: となり同士でゴール もも→そら→しろ)
]

export interface ManekkoState {
  round: number
  totalRounds: number
  sequence: number[]
  cursor: number
  hintPadId: number | null
  phase: 'watch' | 'play' | 'round_clear' | 'all_clear'
}

export function createManekkoState(round = 0): ManekkoState {
  const safeRound = Math.max(0, Math.min(round, ROUND_SEQUENCES.length - 1))
  return {
    round: safeRound,
    totalRounds: ROUND_SEQUENCES.length,
    sequence: ROUND_SEQUENCES[safeRound],
    cursor: 0,
    hintPadId: null,
    phase: 'watch',
  }
}

export function startPlayPhase(state: ManekkoState): ManekkoState {
  return { ...state, phase: 'play', cursor: 0, hintPadId: null }
}

export interface ManekkoTapResult {
  next: ManekkoState
  event: 'hit' | 'round_clear' | 'all_clear' | 'gentle_hint' | 'noop'
  expectedPadId?: number
}

export function tapRhythmPad(state: ManekkoState, padId: number): ManekkoTapResult {
  if (state.phase !== 'play') return { next: state, event: 'noop' }
  const expected = state.sequence[state.cursor]
  if (padId !== expected) {
    return { next: { ...state, hintPadId: expected }, event: 'gentle_hint', expectedPadId: expected }
  }
  const nextCursor = state.cursor + 1
  if (nextCursor >= state.sequence.length) {
    const isLast = state.round >= state.totalRounds - 1
    return {
      next: { ...state, cursor: nextCursor, hintPadId: null, phase: isLast ? 'all_clear' : 'round_clear' },
      event: isLast ? 'all_clear' : 'round_clear',
      expectedPadId: expected,
    }
  }
  return {
    next: { ...state, cursor: nextCursor, hintPadId: null },
    event: 'hit',
    expectedPadId: expected,
  }
}

export function advanceRound(state: ManekkoState): ManekkoState {
  if (state.round >= state.totalRounds - 1) return createManekkoState(0)
  return createManekkoState(state.round + 1)
}
