import { useEffect, useRef, useState } from 'react'
import { playCelebrateChime, playMarimba, playSoftGutPang, softBuzz, unlockToyAudio } from '../../audio/toyAudio'
import { playVoice } from '../../audio/voice'
import { HoldBackButton } from '../../ui/HoldBackButton'
import { StarIcon } from '../../ui/Icons'
import { SoftBallSvg } from '../../ui/SoftBallSvg'
import { SoftRacketSvg, SpringNetSvg } from '../../ui/SoftTennisArt'
import { advanceRound, createManekkoState, RHYTHM_PADS, startPlayPhase, tapRhythmPad } from './manekkoLogic'
import './manekko.css'

interface Props {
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

/** 3歳〜「まねっこ リズム ラリー」— 8音（ド〜たかいド）1フレーム音ハメ・返球ラリー・もういちど再生 */
export function ManekkoToy({ onExit, onUnlockStamp, onMilestone }: Props) {
  const [mode, setMode] = useState<'mimic' | 'free'>('mimic')
  const [state, setState] = useState(() => createManekkoState(0))
  const [replaySeed, setReplaySeed] = useState(0)
  const [litPad, setLitPad] = useState<number | null>(null)
  const [netWave, setNetWave] = useState(0)
  const [coachSwing, setCoachSwing] = useState(0)
  const [coachGut, setCoachGut] = useState(0)
  const [flyBall, setFlyBall] = useState<FlyShot | null>(null)
  const timersRef = useRef<number[]>([])
  const shotSeqRef = useRef(0)

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }

  useEffect(() => () => clearTimers(), [])

  const launchDemo = (padId: number) => {
    const pad = RHYTHM_PADS[padId]
    const pos = PAD_TARGET_POS[padId]
    const shotId = ++shotSeqRef.current
    setCoachSwing(24)
    setCoachGut(1)
    setNetWave(0.85)
    playSoftGutPang(0.95 + padId * 0.05, 0.22)
    setFlyBall({ id: shotId, color: pad.color, fx: COACH_ORIGIN.x, fy: COACH_ORIGIN.y, tx: pos.x, ty: pos.y, durationMs: 320 })
    const t0 = window.setTimeout(() => {
      setCoachSwing(0)
      setCoachGut(0)
    }, 180)
    // ボール着弾と1フレーム同期で音＆発光
    const t1 = window.setTimeout(() => {
      setLitPad(padId)
      playMarimba(padId)
      setNetWave(0)
      setFlyBall((cur) => (cur?.id === shotId ? null : cur))
    }, 315)
    const t2 = window.setTimeout(() => {
      setLitPad((cur) => (cur === padId ? null : cur))
    }, 640)
    timersRef.current.push(t0, t1, t2)
  }

  const launchReturn = (padId: number) => {
    const pad = RHYTHM_PADS[padId]
    const pos = PAD_TARGET_POS[padId]
    const shotId = ++shotSeqRef.current
    setFlyBall({ id: shotId, color: pad.color, fx: pos.x, fy: pos.y, tx: COACH_ORIGIN.x, ty: COACH_ORIGIN.y, durationMs: 300 })
    const tHit = window.setTimeout(() => {
      setNetWave(-0.65)
      setCoachSwing(-14)
      setCoachGut(0.85)
      setFlyBall((cur) => (cur?.id === shotId ? null : cur))
    }, 295)
    const tRest = window.setTimeout(() => {
      setNetWave(0)
      setCoachSwing(0)
      setCoachGut(0)
    }, 480)
    timersRef.current.push(tHit, tRest)
  }

  useEffect(() => {
    if (mode !== 'mimic' || state.phase !== 'watch') return
    clearTimers()
    playVoice('manekkoWatch')
    const startDelay = 540
    const stepMs = 880
    state.sequence.forEach((padId, idx) => {
      const t = window.setTimeout(() => launchDemo(padId), startDelay + idx * stepMs)
      timersRef.current.push(t)
    })
    const tPlay = window.setTimeout(() => {
      setState((prev) => startPlayPhase(prev))
      playVoice('manekkoTurn')
    }, startDelay + state.sequence.length * stepMs + 280)
    timersRef.current.push(tPlay)
  }, [mode, state.phase, state.round, state.sequence, replaySeed])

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
      setState(createManekkoState(0))
      setReplaySeed((s) => s + 1)
    }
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
    if (mode === 'mimic' && state.phase !== 'play') return

    setLitPad(padId)
    playSoftGutPang(0.95 + padId * 0.05, 0.18)
    playMarimba(padId)
    const tClear = window.setTimeout(() => {
      setLitPad((cur) => (cur === padId ? null : cur))
    }, 280)
    timersRef.current.push(tClear)

    if (mode === 'free') {
      launchReturn(padId)
      return
    }

    const res = tapRhythmPad(state, padId)
    setState(res.next)

    if (res.event === 'hit' || res.event === 'round_clear' || res.event === 'all_clear') {
      launchReturn(padId)
    }

    if (res.event === 'round_clear') {
      playVoice('manekkoGood')
      onUnlockStamp('manekko_r1')
      const t = window.setTimeout(() => setState((prev) => advanceRound(prev)), 1100)
      timersRef.current.push(t)
    } else if (res.event === 'all_clear') {
      playCelebrateChime()
      playVoice('manekkoDone')
      onUnlockStamp('manekko_clear')
      onMilestone('manekko_clear', 'まねっこ リズム ラリーを クリアした日')
    }
  }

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

      <section className="manekko-stage omni-surface">
        {mode === 'free' || state.phase !== 'all_clear' ? (
          <>
            {/* 上コート：コーチのガット付きラケット＆おてほんメッセージ */}
            <div className="manekko-top-court">
              <div className="coach-racket-wrap" aria-hidden="true">
                <SoftRacketSvg
                  frameColor="#84C7D0"
                  frameStroke="#3C6B73"
                  accentColor="#FAD860"
                  angle={198 + coachSwing}
                  gutFlex={coachGut}
                  size={116}
                />
              </div>
              <div className="manekko-top-info">
                <p className="manekko-msg" aria-live="polite">
                  {mode === 'free' && 'すきな おとを ぽんぽん ならそう♪'}
                  {mode === 'mimic' && state.phase === 'watch' && 'よく みて、きいてね'}
                  {mode === 'mimic' && state.phase === 'play' && 'おなじ じゅんばんで ぽんっ！'}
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
                  </div>
                )}
              </div>
            </div>

            {/* 揺れるネット */}
            <div className="manekko-net-wrap" aria-hidden="true">
              <SpringNetSvg wave={netWave} />
            </div>

            {/* ネット越しバウンド飛行ボール（X/Y分離で滑らか放物線） */}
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
                  <SoftBallSvg color={flyBall.color} mood="pop" size={48} />
                </div>
              </div>
            )}

            {/* 木琴マリンバ風の8音板ゾーン（ドレミファソラシド） */}
            <div className="manekko-grid">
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
                    <SoftBallSvg color={pad.color} mood={isLit ? 'pop' : 'happy'} size={54} />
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
            <SoftBallSvg color="coral" mood="proud" size={118} />
            <h2>リズム ラリー クリア！</h2>
            <p>おやこトーク：「どの おとが いちばん すきだった？」</p>
            <button type="button" className="btn-sage" onClick={() => setState(createManekkoState(0))}>
              もう いっかい！
            </button>
          </div>
        )}
      </section>
    </main>
  )
}
