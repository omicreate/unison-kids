import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import {
  playBasketKoron,
  playCelebrateChime,
  playGentleHintTone,
  playKalimba,
  playPuni,
  softBuzz,
  unlockToyAudio,
} from '../../audio/toyAudio'
import { playVoice } from '../../audio/voice'
import { BALL_PALETTES } from '../../core/balls'
import type { PlaySpeed } from '../../core/storage'
import { HoldBackButton } from '../../ui/HoldBackButton'
import { StarIcon } from '../../ui/Icons'
import { EdTechBadge, FingerGuideSvg, OnomatopoeiaLayer, usePopBursts } from '../../ui/PlayAffordances'
import { SoftBallSvg } from '../../ui/SoftBallSvg'
import { RollingBasketSvg } from '../../ui/SoftTennisArt'
import { createKagoState, KAGO_TOSS_MS, KAGO_TOTAL, putBallInBasket } from './kagoLogic'
import type { BasketColor, KagoBall, KagoStage } from './kagoLogic'
import './kago.css'

interface Props {
  speed: PlaySpeed
  onCycleSpeed: () => void
  onExit: () => void
  onUnlockStamp: (id: 'kago_first' | 'kago_five' | 'kago_ten') => void
  onMilestone: (id: string, title: string) => void
}

interface FlyingBall {
  id: number
  color: BasketColor
  fromX: number
  fromY: number
  toX: number
  toY: number
}

interface DragBall {
  id: number
  pointerId: number
  startX: number
  startY: number
  x: number
  y: number
  moved: boolean
  wasSelected: boolean
}

const BASKET_LABEL: Record<BasketColor, string> = {
  white: 'しろ',
  yellow: 'きいろ',
  coral: 'もも',
}

/** 2歳〜「いろ・かず かごぽん！」— 5＋5フレーム強調・おつかい指定数・色別せいくらべタワー */
export function KagoToy({ speed, onCycleSpeed, onExit, onUnlockStamp, onMilestone }: Props) {
  const tossMs = KAGO_TOSS_MS[speed]
  const [stage, setStage] = useState<KagoStage>(1)
  const [seed, setSeed] = useState(1)
  const [state, setState] = useState(() => createKagoState(1, 1))
  const [flashMsg, setFlashMsg] = useState('')
  const [flying, setFlying] = useState<FlyingBall | null>(null)
  const [jiggleBasket, setJiggleBasket] = useState<BasketColor | null>(null)
  const [wiggleId, setWiggleId] = useState<number | null>(null)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [drag, setDrag] = useState<DragBall | null>(null)
  const [hoverBasket, setHoverBasket] = useState<BasketColor | null>(null)
  const [pickedWinner, setPickedWinner] = useState(false)
  const [quizMsg, setQuizMsg] = useState('')
  const courtRef = useRef<HTMLElement | null>(null)
  const { pops, pop } = usePopBursts()

  useEffect(() => {
    playVoice('kagoStart')
  }, [stage, seed])

  const basketTargetX = (color: BasketColor) => {
    if (state.colors.length === 2) return color === 'white' ? 28 : 72
    if (color === 'white') return 19
    if (color === 'yellow') return 50
    return 81
  }

  const basketFromX = (xPct: number): BasketColor => {
    if (state.colors.length === 2) return xPct < 50 ? state.colors[0] : state.colors[1]
    if (xPct < 34) return state.colors[0]
    if (xPct < 67) return state.colors[1]
    return state.colors[2]
  }

  const toCourtPct = (clientX: number, clientY: number) => {
    const rect = courtRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 50, y: 45 }
    return {
      x: Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100)),
      y: Math.max(12, Math.min(92, ((clientY - rect.top) / rect.height) * 100)),
    }
  }

  const toss = (chosenBasket: BasketColor, ball?: KagoBall, dropFrom?: { x: number; y: number }) => {
    unlockToyAudio()
    softBuzz(12)
    const targetBall = ball ?? (selectedId != null ? state.active.find((b) => b.id === selectedId) : undefined)
    const res = putBallInBasket(state, chosenBasket, targetBall?.id)
    if (res.event === 'noop' || !res.ball) return

    if (res.event === 'gentle_hint') {
      playGentleHintTone()
      setWiggleId(res.ball.id)
      setFlashMsg(`${BASKET_LABEL[res.ball.color]}の かごへ いれよう`)
      pop(basketTargetX(res.ball.color), 70, 'こっちだよ♪')
      setState(res.next)
      setSelectedId(res.ball.id)
      window.setTimeout(() => setWiggleId(null), 360)
      return
    }

    const fromX = dropFrom?.x ?? res.ball.slotX
    const fromY = dropFrom?.y ?? res.ball.slotY
    const toX = basketTargetX(chosenBasket)
    setSelectedId(null)
    setFlying({ id: res.ball.id, color: res.ball.color, fromX, fromY, toX, toY: 81 })
    setState(res.next)
    setJiggleBasket(chosenBasket)

    const count = res.next.collected.length
    playPuni(0.95 + count * 0.03, 0.14)
    window.setTimeout(() => {
      playBasketKoron(count)
      pop(toX, 74, count === 5 ? '5こ ぴったり！' : 'コロン♪', count === 5 || count === 10)
      setFlying(null)
    }, Math.max(120, tossMs - 10))
    window.setTimeout(() => setJiggleBasket(null), 460)

    setFlashMsg(`${count}こめ！`)
    if (count === 1) {
      onUnlockStamp('kago_first')
    } else if (res.event === 'five') {
      playKalimba(4, 0.24, 0.08)
      playVoice('kagoFive')
      setFlashMsg('5の まとまり！ あと 5こ')
      onUnlockStamp('kago_five')
      onMilestone('kago_five', 'かごぽんで 5こ そろえた日')
    } else if (res.event === 'done') {
      playCelebrateChime()
      playVoice('kagoDone')
      setFlashMsg('10こ ぜんぶ あつまったよ！')
      onUnlockStamp('kago_ten')
      onMilestone('kago_ten', 'かごぽんで 10こ ぜんぶ あつめた日')
    }
  }

  const downBall = (b: KagoBall, e: PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    unlockToyAudio()
    softBuzz(8)
    playPuni(1.06, 0.12)
    const wasSelected = selectedId === b.id
    setSelectedId(b.id)
    setFlashMsg(`${BASKET_LABEL[b.color]}の かごに いれよう！`)
    const p = toCourtPct(e.clientX, e.clientY)
    setDrag({ id: b.id, pointerId: e.pointerId, startX: p.x, startY: p.y, x: p.x, y: p.y, moved: false, wasSelected })
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {}
  }

  const moveBall = (b: KagoBall, e: PointerEvent<HTMLButtonElement>) => {
    if (!drag || drag.id !== b.id || drag.pointerId !== e.pointerId) return
    const p = toCourtPct(e.clientX, e.clientY)
    const dist = Math.hypot(p.x - drag.startX, p.y - drag.startY)
    setDrag({ ...drag, x: p.x, y: p.y, moved: drag.moved || dist >= 5 })
    setHoverBasket(p.y >= 60 ? basketFromX(p.x) : null)
  }

  const upBall = (b: KagoBall, e: PointerEvent<HTMLButtonElement>) => {
    if (!drag || drag.id !== b.id || drag.pointerId !== e.pointerId) return
    const p = toCourtPct(e.clientX, e.clientY)
    const moved = drag.moved
    const wasSelected = drag.wasSelected
    setDrag(null)
    setHoverBasket(null)
    if (moved && p.y >= 56) {
      toss(basketFromX(p.x), b, { x: p.x, y: p.y })
    } else if (!moved && wasSelected) {
      toss(b.color, b)
    }
  }

  const switchStage = (nextStage: KagoStage) => {
    unlockToyAudio()
    setStage(nextStage)
    const nextSeed = seed + 13
    setSeed(nextSeed)
    setState(createKagoState(nextStage, nextSeed))
    setSelectedId(null)
    setDrag(null)
    setHoverBasket(null)
    setFlashMsg('')
    setPickedWinner(false)
    setQuizMsg('')
  }

  const pickTower = (color: BasketColor, count: number) => {
    unlockToyAudio()
    if (count === maxCount) {
      playCelebrateChime()
      setPickedWinner(true)
      setQuizMsg(`せいかい！ ${BASKET_LABEL[color]}が いちばん たかいね！`)
    } else {
      playGentleHintTone()
      setQuizMsg(`これは ${count}こだね！ いちばん たかい タワーを さわってみよう♪`)
    }
  }

  const counts = state.colors.map((c) => ({ color: c, count: state.baskets[c].length }))
  const maxCount = Math.max(...counts.map((x) => x.count))
  const firstActive = state.active[0]

  return (
    <main className="toy-screen kago-screen">
      <header className="toy-header">
        <HoldBackButton onExit={onExit} />
        <div className="kago-stage-seg" role="group" aria-label="ステージ">
          <button type="button" className={stage === 1 ? 'is-on' : ''} onClick={() => switchStage(1)}>
            2いろ
          </button>
          <button type="button" className={stage === 2 ? 'is-on' : ''} onClick={() => switchStage(2)}>
            3いろ
          </button>
          <button type="button" className={stage === 3 ? 'is-on' : ''} onClick={() => switchStage(3)}>
            おつかい
          </button>
        </div>
        <span className="toy-pill-badge">
          {state.collected.length} / {KAGO_TOTAL}
        </span>
      </header>

      <EdTechBadge text="色わけ・「5のまとまり」・数くらべ" speed={speed} onCycleSpeed={onCycleSpeed} />

      {/* モンテッソーリ式 5＋5 木の10フレーム */}
      <section
        className={`ten-frame ${state.collected.length >= 5 ? 'is-five-full' : ''}`}
        aria-label={`いま ${state.collected.length} こ`}
      >
        {Array.from({ length: KAGO_TOTAL }).map((_, i) => {
          const c = state.collected[i]
          return (
            <div key={i} className={`tf-cell ${i < 5 ? 'is-top-five' : ''}`}>
              {c && (
                <span
                  className="tf-dot"
                  style={{
                    background: BALL_PALETTES[c].fill,
                    borderColor: BALL_PALETTES[c].stroke,
                  }}
                />
              )}
              {!c && i === 4 && <span className="tf-mark">5</span>}
              {!c && i === 9 && <span className="tf-mark">10</span>}
            </div>
          )
        })}
      </section>

      <section className="kago-court omni-surface" ref={courtRef}>
        {!state.done ? (
          <>
            <p className="kago-msg" aria-live="polite">
              {flashMsg ||
                (stage === 3
                  ? `しろ${state.quotas.white}・きいろ${state.quotas.yellow}・もも${state.quotas.coral} こを あつめよう！`
                  : stage === 2
                    ? '3いろの かごへ はこぼう！'
                    : 'ボールを おなじ色の かごへ！')}
            </p>

            {/* 最初の1球を入れるまでのやさしいゆびガイド */}
            {state.collected.length === 0 && !drag && firstActive && (
              <div
                className="kago-finger-guide"
                style={{
                  left: `${firstActive.slotX + 4}%`,
                  top: `${firstActive.slotY + 12}%`,
                }}
              >
                <FingerGuideSvg size={38} />
              </div>
            )}

            {/* 待機ボール最大3球 */}
            {state.active.map((b) => {
              const isDragging = drag?.id === b.id
              const isSelected = selectedId === b.id
              const leftPct = isDragging ? drag.x : b.slotX
              const topPct = isDragging ? drag.y : b.slotY
              return (
                <button
                  key={b.id}
                  type="button"
                  className={`kago-active-ball ${wiggleId === b.id ? 'is-wiggle' : ''} ${isSelected ? 'is-selected' : ''} ${isDragging ? 'is-dragging' : ''}`}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  onPointerDown={(e) => downBall(b, e)}
                  onPointerMove={(e) => moveBall(b, e)}
                  onPointerUp={(e) => upBall(b, e)}
                  onPointerCancel={() => {
                    setDrag(null)
                    setHoverBasket(null)
                  }}
                  aria-label={`${BASKET_LABEL[b.color]}の ボールを えらぶ`}
                >
                  <div className="kago-ball-bob">
                    <SoftBallSvg color={b.color} mood={isDragging || isSelected ? 'pop' : 'happy'} size={84} />
                    <span className="kago-ball-chip">{BASKET_LABEL[b.color]}</span>
                  </div>
                </button>
              )
            })}

            {flying && (
              <div
                className="kago-fly"
                style={{
                  ['--fx' as string]: `${flying.fromX}%`,
                  ['--fy' as string]: `${flying.fromY}%`,
                  ['--tx' as string]: `${flying.toX}%`,
                  ['--ty' as string]: `${flying.toY}%`,
                  ['--kago-dur' as string]: `${tossMs}ms`,
                }}
                aria-hidden="true"
              >
                <div className="kago-fly-inner">
                  <SoftBallSvg color={flying.color} mood="pop" size={60} />
                </div>
              </div>
            )}

            <OnomatopoeiaLayer items={pops} />

            {/* キャスター付き ボールカゴ（個数バッジ＆おつかい残数） */}
            <div className={`kago-baskets cols-${state.colors.length}`}>
              {state.colors.map((c) => {
                const isHint = state.hintColor === c || hoverBasket === c
                const got = state.baskets[c].length
                const quota = state.quotas[c]
                const remain = Math.max(0, quota - got)
                return (
                  <button
                    key={c}
                    type="button"
                    className={`kago-basket-btn ${isHint ? 'is-hint' : ''}`}
                    onClick={() => toss(c)}
                    aria-label={`${BASKET_LABEL[c]}の かご`}
                  >
                    <span className={`kago-basket-count ${stage === 3 && remain === 0 ? 'is-full' : ''}`}>
                      {stage === 3 ? (remain === 0 ? 'ぴったり！' : `あと ${remain}こ`) : `${got}こ`}
                    </span>
                    <RollingBasketSvg
                      color={c}
                      label={BASKET_LABEL[c]}
                      balls={state.baskets[c]}
                      highlight={isHint}
                      jiggle={jiggleBasket === c}
                    />
                  </button>
                )
              })}
            </div>
          </>
        ) : (
          <div className="kago-done-card">
            <div className="kago-stars" aria-hidden="true">
              <StarIcon size={28} />
              <StarIcon size={36} />
              <StarIcon size={28} />
            </div>
            <h2>10こ ぜんぶ あつまったよ！</h2>
            <p className="kago-compare-q" aria-live="polite">
              {quizMsg || 'どの いろが いちばん おおい？ さわってみよう！'}
            </p>
            <div className="kago-compare-towers" aria-label="いろごとの かずくらべ">
              {counts.map(({ color, count }) => (
                <button
                  key={color}
                  type="button"
                  className={`kago-tower ${pickedWinner && count === maxCount ? 'is-most' : ''}`}
                  onClick={() => pickTower(color, count)}
                  aria-label={`${BASKET_LABEL[color]}の タワー ${count}こ`}
                >
                  {pickedWinner && count === maxCount && <span className="kago-crown-badge">いちばん！</span>}
                  <div className="kago-tower-stack">
                    {Array.from({ length: count }).map((_, i) => (
                      <SoftBallSvg key={i} color={color} mood="proud" size={26} />
                    ))}
                  </div>
                  <strong className="kago-tower-num">
                    {BASKET_LABEL[color]} {count}こ
                  </strong>
                </button>
              ))}
            </div>
            <div className="kago-done-actions">
              <button type="button" className="btn-soft" onClick={() => switchStage(stage)}>
                もう いっかい！
              </button>
              <button
                type="button"
                className="btn-sage"
                onClick={() => switchStage(stage === 1 ? 2 : stage === 2 ? 3 : 1)}
              >
                {stage === 1 ? '3いろへ！' : stage === 2 ? 'おつかいへ！' : 'つぎの ステージ！'}
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
