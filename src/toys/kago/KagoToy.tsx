import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { playBasketKoron, playCelebrateChime, playKalimba, playPuni, softBuzz, unlockToyAudio } from '../../audio/toyAudio'
import { playVoice } from '../../audio/voice'
import { BALL_PALETTES } from '../../core/balls'
import { HoldBackButton } from '../../ui/HoldBackButton'
import { StarIcon } from '../../ui/Icons'
import { SoftBallSvg } from '../../ui/SoftBallSvg'
import { RollingBasketSvg } from '../../ui/SoftTennisArt'
import { createKagoState, KAGO_TOTAL, putBallInBasket } from './kagoLogic'
import type { BasketColor, KagoBall, KagoStage } from './kagoLogic'
import './kago.css'

interface Props {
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

/** 2歳〜「いろ・かず かごぽん！」— ドラッグ＆タップ選択・放物線投げ入れ・玉が溜まるキャスターカゴ・2ステージ */
export function KagoToy({ onExit, onUnlockStamp, onMilestone }: Props) {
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
  const courtRef = useRef<HTMLElement | null>(null)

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
    const targetBall =
      ball ?? (selectedId != null ? state.active.find((b) => b.id === selectedId) : undefined)
    const res = putBallInBasket(state, chosenBasket, targetBall?.id)
    if (res.event === 'noop' || !res.ball) return

    if (res.event === 'gentle_hint') {
      playPuni(0.84, 0.16)
      setWiggleId(res.ball.id)
      setFlashMsg(`${BASKET_LABEL[res.ball.color]}の かごへ いれよう`)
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
    playPuni(0.95 + count * 0.03, 0.16)
    window.setTimeout(() => {
      playBasketKoron(count)
      setFlying(null)
    }, 260)
    window.setTimeout(() => setJiggleBasket(null), 460)

    setFlashMsg(`${count}こめ！`)
    if (count === 1) {
      onUnlockStamp('kago_first')
    } else if (res.event === 'five') {
      playKalimba(4, 0.25, 0.08)
      playVoice('kagoFive')
      setFlashMsg('5こ ぴったり！')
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
      const targetBasket = basketFromX(p.x)
      toss(targetBasket, b, { x: p.x, y: p.y })
    } else if (!moved && wasSelected) {
      // 1〜2さい向け補助：同じボールを2回ぽんぽんタップしても対応カゴへ入る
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
  }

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
        </div>
        <span className="toy-pill-badge">
          {state.collected.length} / {KAGO_TOTAL}
        </span>
      </header>

      {/* モンテッソーリ式 5＋5 木の10フレーム */}
      <section className="ten-frame" aria-label={`いま ${state.collected.length} こ`}>
        {Array.from({ length: KAGO_TOTAL }).map((_, i) => {
          const c = state.collected[i]
          return (
            <div key={i} className="tf-cell">
              {c && (
                <span
                  className="tf-dot"
                  style={{
                    background: BALL_PALETTES[c].fill,
                    borderColor: BALL_PALETTES[c].stroke,
                  }}
                />
              )}
            </div>
          )
        })}
      </section>

      <section className="kago-court omni-surface" ref={courtRef}>
        {!state.done ? (
          <>
            <p className="kago-msg" aria-live="polite">
              {flashMsg || (stage === 2 ? '3いろの かごへ はこぼう！' : 'ボールを かごへ はこぼう！')}
            </p>

            {/* 待機ボール最大3球（.kago-court 共通座標） */}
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
                  <SoftBallSvg color={b.color} mood={isDragging || isSelected ? 'pop' : 'happy'} size={86} />
                  <span className="kago-ball-chip">{BASKET_LABEL[b.color]}</span>
                </button>
              )
            })}

            {/* 放物線フライト演出（X/Y分離・不透明のままカゴの中へ） */}
            {flying && (
              <div
                className="kago-fly"
                style={{
                  ['--fx' as string]: `${flying.fromX}%`,
                  ['--fy' as string]: `${flying.fromY}%`,
                  ['--tx' as string]: `${flying.toX}%`,
                  ['--ty' as string]: `${flying.toY}%`,
                }}
                aria-hidden="true"
              >
                <div className="kago-fly-inner">
                  <SoftBallSvg color={flying.color} mood="pop" size={62} />
                </div>
              </div>
            )}

            {/* キャスター付き ボールカゴ（玉が本当に溜まる！） */}
            <div className={`kago-baskets cols-${state.colors.length}`}>
              {state.colors.map((c) => {
                const isHint = state.hintColor === c || hoverBasket === c
                return (
                  <button
                    key={c}
                    type="button"
                    className={`kago-basket-btn ${isHint ? 'is-hint' : ''}`}
                    onClick={() => toss(c)}
                    aria-label={`${BASKET_LABEL[c]}の かご`}
                  >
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
              <StarIcon size={34} />
              <StarIcon size={44} />
              <StarIcon size={34} />
            </div>
            <RollingBasketSvg color="yellow" label="まんたん" balls={state.collected} />
            <h2>10こ ぜんぶ あつまったよ！</h2>
            <p>おやこトーク：「どの いろが いちばん おおかった？」</p>
            <div className="kago-done-btns">
              <button type="button" className="btn-sage" onClick={() => switchStage(stage === 1 ? 2 : 1)}>
                {stage === 1 ? '3いろにも ちょうせん！' : 'もう いっかい！'}
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
