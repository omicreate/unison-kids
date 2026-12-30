// おとまね ラリー の純粋ロジック（4ラウンド・まちがえてもヒントが光るエラーレス設計）
import type { BallColor } from '../../core/balls'
import type { PlaySpeed } from '../../core/storage'

export interface ManekkoTiming {
  startDelayMs: number
  backswingMs: number
  demoFlightMs: number
  padLitMs: number
  stepMs: number
  returnFlightMs: number
  roundAdvanceMs: number
}

export const MANEKKO_SPEED_TIMING: Record<PlaySpeed, ManekkoTiming> = {
  slow: { startDelayMs: 460, backswingMs: 240, demoFlightMs: 760, padLitMs: 580, stepMs: 1680, returnFlightMs: 640, roundAdvanceMs: 1350 },
  normal: { startDelayMs: 440, backswingMs: 190, demoFlightMs: 540, padLitMs: 440, stepMs: 1260, returnFlightMs: 460, roundAdvanceMs: 1150 },
  fast: { startDelayMs: 380, backswingMs: 140, demoFlightMs: 360, padLitMs: 320, stepMs: 900, returnFlightMs: 320, roundAdvanceMs: 950 },
}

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
  [0], // R1: ド (1音)
  [0, 2], // R2: ド → ミ (2音)
  [4, 2], // R3: ソ → ミ (2音)
  [0, 4, 7], // R4: ド → ソ → たかいド (3音)
]

export function createOmakaseRounds(seed = 1): number[][] {
  let s = (Math.abs(seed) * 1664525 + 1013904223) >>> 0
  const pick = (pool: number[]) => {
    s = (s * 1664525 + 1013904223) >>> 0
    return pool[s % pool.length]
  }
  const consonant = [0, 2, 4, 5, 7]
  return [
    [pick([0, 2, 4])],
    [pick(consonant), pick([0, 2, 4, 5])],
    [pick([1, 2, 3, 4, 5]), pick([0, 2, 4, 7])],
    [pick([0, 2, 4]), pick([2, 4, 5, 6]), pick([0, 4, 7])],
  ]
}

export const COURSE_SETS: { id: string; label: string; rounds: number[][] }[] = [
  { id: 'domiso', label: 'ドミソ', rounds: ROUND_SEQUENCES },
  { id: 'kirakira', label: 'きらきら', rounds: [[0], [0, 4], [5, 4], [3, 2, 1]] },
  { id: 'tulip', label: 'チューリップ', rounds: [[0], [0, 1], [1, 2], [4, 2, 0]] },
  { id: 'choucho', label: 'ちょうちょ', rounds: [[4], [4, 2], [3, 1], [0, 2, 4]] },
  { id: 'omakase', label: 'おまかせ', rounds: createOmakaseRounds(1) },
]

export interface ManekkoState {
  round: number
  totalRounds: number
  courseIndex: number
  seed: number
  sequence: number[]
  cursor: number
  hintPadId: number | null
  phase: 'watch' | 'play' | 'round_clear' | 'all_clear'
}

export function createManekkoState(round = 0, courseIndex = 0, seed = 1): ManekkoState {
  const safeCourse = ((courseIndex % COURSE_SETS.length) + COURSE_SETS.length) % COURSE_SETS.length
  const course = COURSE_SETS[safeCourse]
  const rounds = course.id === 'omakase' ? createOmakaseRounds(seed) : course.rounds
  const safeRound = Math.max(0, Math.min(round, rounds.length - 1))
  return {
    round: safeRound,
    totalRounds: rounds.length,
    courseIndex: safeCourse,
    seed,
    sequence: rounds[safeRound],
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
  if (state.round >= state.totalRounds - 1) return createManekkoState(0, state.courseIndex + 1, state.seed + 1)
  return createManekkoState(state.round + 1, state.courseIndex, state.seed)
}
