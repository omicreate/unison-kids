import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import {
  playCelebrateChime,
  playCourtBounceTon,
  playMarimba,
  playNetWhoosh,
  playPuni,
  playSoftGutPang,
  SCALE_NOTES,
  softBuzz,
  unlockToyAudio,
} from '../../audio/toyAudio'
import { playVoice } from '../../audio/voice'
import type { PlaySpeed } from '../../core/storage'
import { HoldBackButton } from '../../ui/HoldBackButton'
import { StarIcon } from '../../ui/Icons'
import { EdTechBadge, FingerGuideSvg, OnomatopoeiaLayer, usePopBursts } from '../../ui/PlayAffordances'
import { SoftBallSvg } from '../../ui/SoftBallSvg'
import { SoftRacketSvg, SpringNetSvg } from '../../ui/SoftTennisArt'
import { createOyakoState, OYAKO_SPEED_CONFIG, stepOyako } from './oyakoLogic'
import type { OyakoMode, OyakoState } from './oyakoLogic'
import './oyako.css'

interface Props {
  speed: PlaySpeed
  onCycleSpeed: () => void
  onExit: () => void
  onUnlockStamp: (id: 'oyako_first' | 'oyako_five' | 'oyako_ten') => void
  onMilestone: (id: string, title: string) => void
}

/** 3〜6さい×おやこ「ぽんぽん ラリー」— 初期ひとりで即ラリー・4色ボール進化・★5キラキラ・トン→パーン！タイミング輪 */
export function OyakoToy({ speed, onCycleSpeed, onExit, onUnlockStamp, onMilestone }: Props) {
  const [mode, setMode] = useState<OyakoMode>('solo')
  const [snap, setSnap] = useState<OyakoState>(() => createOyakoState('solo', 0, speed))
  const [starPop, setStarPop] = useState(false)
  const [starFever, setStarFever] = useState(false)
  const [touched, setTouched] = useState(false)
  const [trail, setTrail] = useState<{ x: number; y: number }[]>([])
  const stateRef = useRef<OyakoState>(createOyakoState('solo', 0, speed))
  const courtRef = useRef<HTMLDivElement | null>(null)
  const hitOnceRef = useRef(false)
  const topTargetRef = useRef(0.5)
  const bottomTargetRef = useRef(0.5)
  const pointerSidesRef = useRef<Map<number, 'top' | 'bottom'>>(new Map())
  const { pops, pop } = usePopBursts()

  useEffect(() => {
    playVoice('oyakoStart')
  }, [])

  useEffect(() => {
    const cur = stateRef.current
    const cfg = OYAKO_SPEED_CONFIG[speed]
    stateRef.current = {
      ...cur,
      speed,
      vy: (Math.sign(cur.vy) || 1) * cfg.baseVy,
    }
  }, [speed])

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    let frame = 0
    const loop = (now: number) => {
      if (document.hidden) {
        last = now
        raf = requestAnimationFrame(loop)
        return
      }
      const dt = (now - last) / 1000
      last = now
      const clampedDt = Math.min(0.05, Math.max(0, dt))
      const lerp = Math.min(1, clampedDt * 18)
      const cur = stateRef.current
      const prevBest = cur.best
      const movedState: OyakoState = {
        ...cur,
        bottomX: cur.bottomX + (bottomTargetRef.current - cur.bottomX) * lerp,
        topX: cur.mode === 'coop' ? cur.topX + (topTargetRef.current - cur.topX) * lerp : cur.topX,
      }
      const { next, events } = stepOyako(movedState, clampedDt)
      stateRef.current = next
      frame += 1
      if (next.count >= 3 && frame % 3 === 0) {
        setTrail((prev) => [...prev.slice(-2), { x: next.ballX, y: next.ballY }])
      } else if (next.count < 3 && frame % 6 === 0) {
        setTrail([])
      }

      for (const ev of events) {
        if (ev.type === 'bounce_hit') {
          playSoftGutPang(ev.side === 'top' ? 1.06 : ev.nice ? 1.02 : 0.94, ev.nice ? 0.32 : 0.25, ev.nice)
          softBuzz(ev.nice ? 14 : 10)
          if (next.count === 3) {
            pop(next.ballX * 100, ev.side === 'top' ? 23 : 76, 'きいろに へんしん！', true)
          } else if (next.count === 10) {
            pop(next.ballX * 100, ev.side === 'top' ? 23 : 76, 'あおぞらボール！', true)
          } else if (next.count >= 3 && next.best > prevBest) {
            pop(next.ballX * 100, ev.side === 'top' ? 23 : 76, 'しんきろく！', true)
          } else {
            pop(next.ballX * 100, ev.side === 'top' ? 23 : 76, ev.nice ? 'パァーン♪' : 'パーン！', Boolean(ev.nice))
          }
          if (!hitOnceRef.current) {
            hitOnceRef.current = true
            onUnlockStamp('oyako_first')
          }
        } else if (ev.type === 'star_hit') {
          playMarimba(ev.note ?? 0, 0.32)
          pop(next.ballX * 100, next.ballY * 100 - 4, 'キラリン♪', true)
          setStarPop(true)
          window.setTimeout(() => setStarPop(false), 320)
        } else if (ev.type === 'star_fever') {
          ;[0, 2, 4, 7].forEach((nIdx, i) => window.setTimeout(() => playMarimba(nIdx, 0.24), i * 65))
          pop(50, 42, `★${ev.note ?? 5}こ キラキラ！`, true)
          setStarFever(true)
          window.setTimeout(() => setStarFever(false), 900)
        } else if (ev.type === 'court_bounce') {
          playCourtBounceTon(0.24)
          pop(next.ballX * 100, next.vy > 0 ? 70 : 30, 'トン！')
        } else if (ev.type === 'net_cross') {
          playNetWhoosh(0.11)
        } else if (ev.type === 'gentle_reset') {
          playPuni(1.12, 0.14)
        } else if (ev.type === 'five') {
          playCelebrateChime()
          playVoice('oyakoFive')
          onUnlockStamp('oyako_five')
          onMilestone('oyako_five', 'おやこラリーが 5かい つづいた日')
        } else if (ev.type === 'ten') {
          playCelebrateChime()
          playVoice('oyakoTen')
          onUnlockStamp('oyako_ten')
          onMilestone('oyako_ten', 'おやこラリーが 10かい つづいた日')
        }
      }
      setSnap(next)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [onMilestone, onUnlockStamp, pop])

  const switchMode = (nextMode: OyakoMode) => {
    unlockToyAudio()
    setMode(nextMode)
    setTouched(false)
    setTrail([])
    topTargetRef.current = 0.5
    bottomTargetRef.current = 0.5
    pointerSidesRef.current.clear()
    const fresh = createOyakoState(nextMode, stateRef.current.best, speed)
    stateRef.current = fresh
    setSnap(fresh)
  }

  const downCourt = (e: PointerEvent<HTMLDivElement>) => {
    unlockToyAudio()
    setTouched(true)
    const rect = courtRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return
    const nx = Math.max(0.16, Math.min(0.84, (e.clientX - rect.left) / rect.width))
    const ny = (e.clientY - rect.top) / rect.height
    const side: 'top' | 'bottom' = ny < 0.5 && mode === 'coop' ? 'top' : 'bottom'
    pointerSidesRef.current.set(e.pointerId, side)
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {}
    if (side === 'top') {
      topTargetRef.current = nx
      stateRef.current = { ...stateRef.current, topBoost: 0.28 }
    } else {
      bottomTargetRef.current = nx
      stateRef.current = { ...stateRef.current, bottomBoost: 0.28 }
    }
  }

  const moveCourt = (e: PointerEvent<HTMLDivElement>) => {
    const rect = courtRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return
    const nx = Math.max(0.16, Math.min(0.84, (e.clientX - rect.left) / rect.width))
    const recorded = pointerSidesRef.current.get(e.pointerId)
    const side: 'top' | 'bottom' =
      recorded ?? ((e.clientY - rect.top) / rect.height < 0.5 && mode === 'coop' ? 'top' : 'bottom')
    if (side === 'top') topTargetRef.current = nx
    else bottomTargetRef.current = nx
  }

  const upCourt = (e: PointerEvent<HTMLDivElement>) => {
    pointerSidesRef.current.delete(e.pointerId)
  }

  const ballScale = 0.86 + snap.ballZ * 0.32
  const ballLiftPx = snap.ballZ * 26
  const starNote = SCALE_NOTES[snap.star.note % SCALE_NOTES.length]
  const showAim = snap.vy > 0 || (snap.vy < 0 && mode === 'coop')
  const aimTargetY = snap.vy > 0 ? 0.8 : 0.2
  const aimT = snap.vy !== 0 ? Math.max(0, (aimTargetY - snap.ballY) / snap.vy) : 0
  const aimX = Math.max(0.16, Math.min(0.84, snap.ballX + snap.vx * aimT))
  const bottomTakeBack = snap.vy > 0 && snap.ballY > 0.55 ? -10 : 0
  const topTakeBack = snap.vy < 0 && snap.ballY < 0.45 ? -10 : 0
  const timingRatio = snap.bounceCue > 0 ? snap.bounceCue / OYAKO_SPEED_CONFIG[snap.speed].bounceCueSec : 0

  return (
    <main className="toy-screen oyako-screen">
      <header className="toy-header">
        <HoldBackButton onExit={onExit} />
        <div className="oyako-mode-seg" role="group" aria-label="あそびかた">
          <button type="button" className={mode === 'coop' ? 'is-on' : ''} onClick={() => switchMode('coop')}>
            おやこ 2にん
          </button>
          <button type="button" className={mode === 'solo' ? 'is-on' : ''} onClick={() => switchMode('solo')}>
            ひとりで
          </button>
        </div>
        <span className={`toy-pill-badge ${starFever ? 'is-star-fever' : ''}`}>★{snap.stars}</span>
      </header>

      <EdTechBadge text="落下予測・1バウンド「トン→パーン！」" speed={speed} onCycleSpeed={onCycleSpeed} />

      <section
        className="oyako-court omni-surface"
        ref={courtRef}
        onPointerDown={downCourt}
        onPointerMove={moveCourt}
        onPointerUp={upCourt}
        onPointerCancel={upCourt}
        aria-label="ぽんぽん ラリー コート"
      >
        <div className="oyako-lines" aria-hidden="true">
          <div className="ol-top" />
          <div className="ol-bottom" />
          <div className="ol-center" />
        </div>

        {/* 左右スライドレール */}
        {mode === 'coop' && <div className="oyako-rail is-top" aria-hidden="true" />}
        <div className="oyako-rail is-bottom" aria-hidden="true" />

        {/* 初回ゆびガイド（触ったらすぐ消える） */}
        {!touched && (
          <div className="oyako-guide-bottom" aria-hidden="true">
            <FingerGuideSvg size={36} className="finger-slide-x" />
            <span>ここを さゆうに なぞろう</span>
          </div>
        )}
        {!touched && mode === 'coop' && (
          <div className="oyako-guide-top" aria-hidden="true">
            <span>おうちの人：ここを左右になぞる</span>
          </div>
        )}

        <div className="oyako-net-wrap" aria-hidden="true">
          <SpringNetSvg wave={snap.netWave} />
        </div>

        {/* ドレミのほしリング */}
        <div
          className={`oyako-star-ring ${starPop ? 'is-pop' : ''}`}
          style={{ left: `${snap.star.x * 100}%`, top: `${snap.star.y * 100}%` }}
          aria-hidden="true"
        >
          <StarIcon size={24} />
          <span>{starNote.shortLabel}</span>
        </div>

        {/* お迎えリング＋「トン→パーン！」収縮タイミング光輪 */}
        {showAim && (
          <span
            className="oyako-aim-mark"
            style={{ left: `${aimX * 100}%`, top: `${aimTargetY * 100}%` }}
            aria-hidden="true"
          >
            {timingRatio > 0 && (
              <span
                className="oyako-timing-ring"
                style={{ transform: `translate(-50%, -50%) scale(${1 + timingRatio * 0.9})` }}
              />
            )}
          </span>
        )}

        {/* 1バウンドのチョーク輪 */}
        {snap.bounceRings.map((r) => (
          <span
            key={r.id}
            className="oyako-bounce-ring"
            style={{
              left: `${r.x * 100}%`,
              top: `${r.y * 100}%`,
              opacity: Math.max(0, 1 - r.age / 0.7),
              transform: `translate(-50%, -50%) scale(${0.6 + r.age * 2.1})`,
            }}
            aria-hidden="true"
          />
        ))}

        {/* パステル残像トレイル（3ラリー以上） */}
        {trail.map((pt, i) => (
          <span
            key={i}
            className="oyako-trail-dot"
            style={{
              left: `${pt.x * 100}%`,
              top: `${pt.y * 100}%`,
              opacity: 0.22 + i * 0.14,
            }}
            aria-hidden="true"
          />
        ))}

        {mode === 'coop' ? (
          <div className="oyako-count is-top" aria-hidden="true">
            ラリー <b>{snap.count}</b>かい
          </div>
        ) : (
          <div className="oyako-count is-coach" aria-hidden="true">
            コーチ ・ さいこう {snap.best}かい
          </div>
        )}
        <div className="oyako-count is-bottom" aria-live="polite">
          {snap.celebrate === 'five'
            ? '5かい！ ハイタッチ！'
            : snap.celebrate === 'ten'
              ? '10かい！ すごいね！'
              : snap.celebrate === 'nice'
                ? 'ナイス パーン！'
                : snap.celebrate === 'miss'
                  ? 'おしい！ もういっかい♪'
                  : `ラリー ${snap.count}かい ・ ★${snap.stars}`}
        </div>

        {(snap.celebrate === 'five' || snap.celebrate === 'ten') && (
          <div className="oyako-highfive" aria-hidden="true">
            <StarIcon size={40} />
            <span>ハイタッチ！</span>
            <StarIcon size={40} />
          </div>
        )}

        <div className="oyako-racket is-top" style={{ left: `${snap.topX * 100}%` }} aria-hidden="true">
          <SoftRacketSvg
            frameColor="#F49B92"
            frameStroke="#824A44"
            accentColor="#FAD860"
            angle={198 + topTakeBack + snap.topSwing}
            gutFlex={snap.topGut}
            size={130}
          />
        </div>

        <div
          className="oyako-ball-shadow"
          style={{
            left: `${snap.ballX * 100}%`,
            top: `${snap.ballY * 100}%`,
            transform: `translate(-50%, -50%) scale(${Math.max(0.45, 1 - snap.ballZ * 0.45)})`,
            opacity: Math.max(0.16, 0.36 - snap.ballZ * 0.16),
          }}
          aria-hidden="true"
        />

        <div
          className="oyako-ball"
          style={{
            left: `${snap.ballX * 100}%`,
            top: `calc(${snap.ballY * 100}% - ${ballLiftPx}px)`,
            transform: `translate(-50%, -50%) scale(${ballScale})`,
          }}
          aria-hidden="true"
        >
          <SoftBallSvg
            color={snap.count >= 10 ? 'sky' : snap.count >= 5 ? 'coral' : snap.count >= 3 ? 'yellow' : 'white'}
            mood={snap.celebrate === 'five' || snap.celebrate === 'ten' || snap.celebrate === 'nice' ? 'proud' : 'happy'}
            size={64}
          />
        </div>

        <div className="oyako-racket is-bottom" style={{ left: `${snap.bottomX * 100}%` }} aria-hidden="true">
          <SoftRacketSvg
            frameColor="#FAD860"
            frameStroke="#8E6C18"
            accentColor="#84C7D0"
            angle={18 + bottomTakeBack + snap.bottomSwing}
            gutFlex={snap.bottomGut}
            size={134}
          />
        </div>

        <OnomatopoeiaLayer items={pops} />
      </section>
    </main>
  )
}
