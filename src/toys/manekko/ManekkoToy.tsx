import { useEffect, useRef, useState } from 'react'
import {
  playCelebrateChime,
  playGentleHintTone,
  playKalimba,
  playMarimba,
  playSoftGutPang,
  playTurnChime,
  softBuzz,
  unlockToyAudio,
} from '../../audio/toyAudio'
import { playVoice } from '../../audio/voice'
import { HoldBackButton } from '../../ui/HoldBackButton'
import { StarIcon } from '../../ui/Icons'
import { EdTechBadge, OnomatopoeiaLayer, usePopBursts } from '../../ui/PlayAffordances'
import { SoftBallSvg } from '../../ui/SoftBallSvg'
import { SoftRacketSvg, SpringNetSvg } from '../../ui/SoftTennisArt'
import type { PlaySpeed } from '../../core/storage'
import {
  advanceRound,
  COURSE_SETS,
  createManekkoState,
  MANEKKO_SPEED_TIMING,
  RHYTHM_PADS,
  startPlayPhase,
  tapRhythmPad,
} from './manekkoLogic'
import './manekko.css'

interface Props {
  speed: PlaySpeed
  onCycleSpeed: () => void
  onExit: () => void
  onUnlockStamp: (id: 'manekko_r1' | 'manekko_clear') => void
  onMilestone: (id: string, title: string) => void
}

interface FlyShot {
  id: number
  color: 'white' | 'yellow' | 'coral' | 'sky'
  fx: number
  fy: number
  tx: number
  ty: number
  durationMs: number
}

const PAD_TARGET_POS = [
  { x: 15, y: 61 },
  { x: 38, y: 61 },
  { x: 62, y: 61 },
  { x: 85, y: 61 },
  { x: 15, y: 84 },
  { x: 38, y: 84 },
  { x: 62, y: 84 },
  { x: 85, y: 84 },
]

const COACH_ORIGIN = { x: 54, y: 11 }

/** 3歳〜「おとまね ラリー」— 予備動作・ターン明暗・返球キャッチ・5コースメロディ・もういちど再生 */
export function ManekkoToy({ speed, onCycleSpeed, onExit, onUnlockStamp, onMilestone }: Props) {
  const timing = MANEKKO_SPEED_TIMING[speed]
  const timingRef = useRef(timing)
  timingRef.current = timing
  const [mode, setMode] = useState<'mimic' | 'free'>('mimic')
  const [state, setState] = useState(() => createManekkoState(0, 0, 1))
  const [replaySeed, setReplaySeed] = useState(0)
  const [litPad, setLitPad] = useState<number | null>(null)
  const [netWave, setNetWave] = useState(0)
  const [coachSwing, setCoachSwing] = useState(0)
  const [coachGut, setCoachGut] = useState(0)
  const [flyBall, setFlyBall] = useState<FlyShot | null>(null)
  const timersRef = useRef<number[]>([])
  const shotSeqRef = useRef(0)
  const { pops, pop } = usePopBursts()

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }

  useEffect(() => () => clearTimers(), [])

  const launchDemo = (padId: number) => {
    const t = timingRef.current
    const pad = RHYTHM_PADS[padId]
    const pos = PAD_TARGET_POS[padId]
    const shotId = ++shotSeqRef.current
    // バックスイングのタメ → ゆっくり山なりのインパクト発射
    setCoachSwing(-16)
    const tSwing = window.setTimeout(() => {
      setCoachSwing(24)
      setCoachGut(1)
      setNetWave(0.85)
      playSoftGutPang(0.95 + padId * 0.05, 0.22)
      setFlyBall({
        id: shotId,
        color: pad.color,
        fx: COACH_ORIGIN.x,
        fy: COACH_ORIGIN.y,
        tx: pos.x,
        ty: pos.y,
        durationMs: t.demoFlightMs,
      })
    }, t.backswingMs)
    const tRest = window.setTimeout(() => {
      setCoachSwing(0)
      setCoachGut(0)
    }, t.backswingMs + 180)
    const landMs = t.backswingMs + t.demoFlightMs - 10
    const tLand = window.setTimeout(() => {
      setLitPad(padId)
      playMarimba(padId)
      pop(pos.x, pos.y - 6, pad.label === 'たかいド' ? 'ド↑' : pad.label)
      setNetWave(0)
      setFlyBall((cur) => (cur?.id === shotId ? null : cur))
    }, landMs)
    const tOff = window.setTimeout(() => {
      setLitPad((cur) => (cur === padId ? null : cur))
    }, landMs + t.padLitMs)
    timersRef.current.push(tSwing, tRest, tLand, tOff)
  }

  const launchReturn = (padId: number) => {
    const t = timingRef.current
    const pad = RHYTHM_PADS[padId]
    const pos = PAD_TARGET_POS[padId]
    const shotId = ++shotSeqRef.current
    setFlyBall({
      id: shotId,
      color: pad.color,
      fx: pos.x,
      fy: pos.y,
      tx: COACH_ORIGIN.x,
      ty: COACH_ORIGIN.y,
      durationMs: t.returnFlightMs,
    })
    const tHit = window.setTimeout(() => {
      playKalimba(padId, 0.16)
      setNetWave(-0.65)
      setCoachSwing(-14)
      setCoachGut(0.85)
      pop(54, 15, 'ぽん♪')
      setFlyBall((cur) => (cur?.id === shotId ? null : cur))
    }, Math.max(80, t.returnFlightMs - 10))
    const tRest = window.setTimeout(() => {
      setNetWave(0)
      setCoachSwing(0)
      setCoachGut(0)
    }, t.returnFlightMs + 180)
    timersRef.current.push(tHit, tRest)
  }

  useEffect(() => {
    if (mode !== 'mimic' || state.phase !== 'watch') return
    clearTimers()
    const tCfg = timingRef.current
    playVoice('manekkoWatch')
    const startDelay = tCfg.startDelayMs
    const stepMs = tCfg.stepMs
    state.sequence.forEach((padId, idx) => {
      const t = window.setTimeout(() => launchDemo(padId), startDelay + idx * stepMs)
      timersRef.current.push(t)
    })
    const tPlay = window.setTimeout(() => {
      setState((prev) => startPlayPhase(prev))
      playTurnChime()
      pop(50, 52, 'きみの ばん！', true)
      playVoice('manekkoTurn')
    }, startDelay + (state.sequence.length - 1) * stepMs + tCfg.backswingMs + tCfg.demoFlightMs + 340)
    timersRef.current.push(tPlay)
  }, [mode, state.phase, state.round, state.sequence, replaySeed, speed, pop])

  // 3秒迷っていたら間違えなくても正解パッドをやさしく光らせる
  useEffect(() => {
    if (mode !== 'mimic' || state.phase !== 'play') return
    const tHint = window.setTimeout(() => {
      setState((prev) =>
        prev.phase === 'play' ? { ...prev, hintPadId: prev.sequence[prev.cursor] ?? null } : prev,
      )
    }, 3000)
    return () => window.clearTimeout(tHint)
  }, [mode, state.phase, state.round, state.cursor])

  const switchMode = (nextMode: 'mimic' | 'free') => {
    unlockToyAudio()
    clearTimers()
    setLitPad(null)
    setFlyBall(null)
    setNetWave(0)
    setCoachSwing(0)
    setCoachGut(0)
    setMode(nextMode)
    if (nextMode === 'mimic') {
      setState(createManekkoState(0, state.courseIndex, state.seed + 1))
      setReplaySeed((s) => s + 1)
    }
  }

  const cycleCourse = () => {
    unlockToyAudio()
    clearTimers()
    setLitPad(null)
    setFlyBall(null)
    setNetWave(0)
    setCoachSwing(0)
    setCoachGut(0)
    setMode('mimic')
    setState((prev) => createManekkoState(0, prev.courseIndex + 1, prev.seed + 1))
    setReplaySeed((s) => s + 1)
  }

  const replayDemo = () => {
    unlockToyAudio()
    clearTimers()
    setLitPad(null)
    setFlyBall(null)
    setState((prev) => ({ ...prev, phase: 'watch', cursor: 0, hintPadId: null }))
    setReplaySeed((s) => s + 1)
  }

  const onTap = (padId: number) => {
    unlockToyAudio()
    softBuzz(10)
    const pad = RHYTHM_PADS[padId]
    const pos = PAD_TARGET_POS[padId]

    if (mode === 'free') {
      setLitPad(padId)
      playSoftGutPang(0.95 + padId * 0.05, 0.2)
      playMarimba(padId)
      pop(pos.x, pos.y - 6, pad.label === 'たかいド' ? 'ド↑' : pad.label)
      launchReturn(padId)
      const tClear = window.setTimeout(() => setLitPad((cur) => (cur === padId ? null : cur)), 280)
      timersRef.current.push(tClear)
      return
    }

    if (state.phase !== 'play') {
      pop(50, 26, 'よくきいてね♪')
      return
    }

    const res = tapRhythmPad(state, padId)
    setState(res.next)

    if (res.event === 'gentle_hint') {
      playGentleHintTone(res.expectedPadId)
      const expectedPos = res.expectedPadId != null ? PAD_TARGET_POS[res.expectedPadId] : pos
      pop(expectedPos.x, expectedPos.y - 6, 'ここだよ♪')
      return
    }

    setLitPad(padId)
    playSoftGutPang(0.95 + padId * 0.05, 0.18)
    playMarimba(padId)
    pop(pos.x, pos.y - 6, 'パーン♪')
    const tClear = window.setTimeout(() => setLitPad((cur) => (cur === padId ? null : cur)), 280)
    timersRef.current.push(tClear)

    if (res.event === 'hit' || res.event === 'round_clear' || res.event === 'all_clear') {
      launchReturn(padId)
    }

    if (res.event === 'round_clear') {
      playVoice('manekkoGood')
      onUnlockStamp('manekko_r1')
      const t = window.setTimeout(() => setState((prev) => advanceRound(prev)), timingRef.current.roundAdvanceMs)
      timersRef.current.push(t)
    } else if (res.event === 'all_clear') {
      playCelebrateChime()
      playVoice('manekkoDone')
      state.sequence.forEach((pId, idx) => {
        const tEncore = window.setTimeout(() => {
          playMarimba(pId, 0.24)
          playKalimba(pId, 0.16, 0.03)
        }, 280 + idx * 140)
        timersRef.current.push(tEncore)
      })
      onUnlockStamp('manekko_clear')
      onMilestone('manekko_clear', 'おとまね ラリーを クリアした日')
    }
  }

  const courseLabel = COURSE_SETS[state.courseIndex]?.label ?? 'ドミソ'

  return (
    <main className="toy-screen manekko-screen">
      <header className="toy-header">
        <HoldBackButton onExit={onExit} />
        <div className="manekko-mode-seg" role="group" aria-label="あそびかた">
          <button type="button" className={mode === 'mimic' ? 'is-on' : ''} onClick={() => switchMode('mimic')}>
            まねっこ
          </button>
          <button type="button" className={mode === 'free' ? 'is-on' : ''} onClick={() => switchMode('free')}>
            じゆうに
          </button>
        </div>
        <span className="toy-pill-badge">
          {mode === 'mimic' ? `${state.round + 1} / ${state.totalRounds}` : '♪8おん'}
        </span>
      </header>

      <EdTechBadge text="コースと音を聞いて覚える 記憶ラリー" speed={speed} onCycleSpeed={onCycleSpeed} />

      <section className="manekko-stage omni-surface">
        {mode === 'free' || state.phase !== 'all_clear' ? (
          <>
            <div className={`manekko-top-court ${mode === 'mimic' && state.phase === 'watch' ? 'is-spotlight' : ''}`}>
              <div className="coach-racket-wrap" aria-hidden="true">
                <SoftRacketSvg
                  frameColor="#84C7D0"
                  frameStroke="#3C6B73"
                  accentColor="#FAD860"
                  angle={198 + coachSwing}
                  gutFlex={coachGut}
                  size={112}
                />
              </div>
              <div className="manekko-top-info">
                <p className="manekko-msg" aria-live="polite">
                  {mode === 'free' && 'すきな おとを ぽんぽん ならそう♪'}
                  {mode === 'mimic' && state.phase === 'watch' && `おてほん(${courseLabel})：みてきいてね`}
                  {mode === 'mimic' && state.phase === 'play' && 'きみの ばん！ おなじ おとを ぽんっ'}
                  {mode === 'mimic' && state.phase === 'round_clear' && 'ばっちり！ おぼえたね'}
                </p>
                {mode === 'mimic' && (
                  <div className="manekko-dots-row">
                    <div className="manekko-dots" aria-hidden="true">
                      {state.sequence.map((_, i) => (
                        <span key={i} className={`m-dot ${i < state.cursor ? 'is-done' : ''}`} />
                      ))}
                    </div>
                    {state.phase === 'play' && (
                      <button type="button" className="manekko-replay-btn" onClick={replayDemo}>
                        もういちど
                      </button>
                    )}
                    <button type="button" className="manekko-replay-btn is-course" onClick={cycleCourse}>
                      うた：{courseLabel}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="manekko-net-wrap" aria-hidden="true">
              <SpringNetSvg wave={netWave} />
            </div>

            {flyBall && (
              <div
                key={flyBall.id}
                className="manekko-fly-ball"
                style={{
                  ['--fx' as string]: `${flyBall.fx}%`,
                  ['--fy' as string]: `${flyBall.fy}%`,
                  ['--tx' as string]: `${flyBall.tx}%`,
                  ['--ty' as string]: `${flyBall.ty}%`,
                  ['--dur' as string]: `${flyBall.durationMs}ms`,
                }}
                aria-hidden="true"
              >
                <div className="manekko-fly-arc">
                  <SoftBallSvg color={flyBall.color} mood="pop" size={46} />
                </div>
              </div>
            )}

            <OnomatopoeiaLayer items={pops} />

            <div
              className={`manekko-grid ${mode === 'mimic' && state.phase === 'watch' ? 'is-watching' : ''} ${mode === 'mimic' && state.phase === 'play' ? 'is-playing' : ''}`}
            >
              {RHYTHM_PADS.map((pad) => {
                const isLit = litPad === pad.id
                const isHint = mode === 'mimic' && state.hintPadId === pad.id
                return (
                  <button
                    key={pad.id}
                    type="button"
                    className={`manekko-pad ${isLit ? 'is-lit' : ''} ${isHint ? 'is-hint' : ''}`}
                    onPointerDown={(e) => {
                      e.stopPropagation()
                      onTap(pad.id)
                    }}
                    aria-label={`${pad.label}の パッド`}
                  >
                    <SoftBallSvg color={pad.color} mood={isLit ? 'pop' : 'happy'} size={52} />
                    <span className="pad-note">{pad.label === 'たかいド' ? 'ド↑' : pad.label}</span>
                  </button>
                )
              })}
            </div>
          </>
        ) : (
          <div className="kago-done-card">
            <div className="kago-stars" aria-hidden="true">
              <StarIcon size={34} />
              <StarIcon size={44} />
              <StarIcon size={34} />
            </div>
            <SoftBallSvg color="coral" mood="proud" size={112} />
            <h2>「{courseLabel}」クリア！</h2>
            <p className="kago-compare-q">おやこトーク：「どの おとが いちばん すきだった？」</p>
            <div className="kago-done-actions">
              <button
                type="button"
                className="btn-soft"
                onClick={() => setState(createManekkoState(0, state.courseIndex, state.seed + 1))}
              >
                もういちど このうた
              </button>
              <button
                type="button"
                className="btn-sage"
                onClick={() => setState(createManekkoState(0, state.courseIndex + 1, state.seed + 1))}
              >
                つぎの うたへ！
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
