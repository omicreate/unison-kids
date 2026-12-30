import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import {
  playAirPumpShupo,
  playCelebrateChime,
  playKalimba,
  playMarimba,
  playNetWhoosh,
  playPeko,
  playPuni,
  SCALE_NOTES,
  softBuzz,
  unlockToyAudio,
} from '../../audio/toyAudio'
import { playVoice } from '../../audio/voice'
import { BALL_PALETTES, isPalmEdgeTouch } from '../../core/balls'
import type { PlaySpeed } from '../../core/storage'
import { HoldBackButton } from '../../ui/HoldBackButton'
import { PumpSvg, StarIcon } from '../../ui/Icons'
import { EdTechBadge, OnomatopoeiaLayer, usePopBursts } from '../../ui/PlayAffordances'
import { SoftBallSvg } from '../../ui/SoftBallSvg'
import { SpringNetSvg } from '../../ui/SoftTennisArt'
import { createOtodamaBalls, OTODAMA_SPEED_CONFIG, pumpLowestAirBall, stepOtodama } from './otodamaPhysics'
import type { PhysicsBall } from './otodamaPhysics'
import './otodama.css'

interface Props {
  speed: PlaySpeed
  onCycleSpeed: () => void
  onExit: () => void
  onUnlockStamp: (id: 'otodama_touch' | 'otodama_pump') => void
  onMilestone: (id: string, title: string) => void
}

interface Ripple {
  id: number
  x: number
  y: number
  color: string
}

type SongMode = 'free' | 'kirakira' | 'tulip' | 'choucho'

const SONGS: Record<Exclude<SongMode, 'free'>, readonly number[]> = {
  kirakira: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0],
  tulip: [0, 1, 2, 0, 1, 2, 4, 2, 1, 0, 1, 2, 1, 0],
  choucho: [4, 2, 2, 3, 1, 1, 0, 1, 2, 3, 4, 4, 4],
}

const SONG_LABELS: Record<SongMode, string> = {
  free: '♪ じゆう',
  kirakira: '♪ きらきら',
  tulip: '♪ チューリップ',
  choucho: '♪ ちょうちょ',
}

const SONG_ORDER: SongMode[] = ['free', 'kirakira', 'tulip', 'choucho']
const RING_SPOTS: [number, number][] = [
  [50, 38],
  [26, 56],
  [72, 46],
  [44, 62],
  [52, 24],
]

/** 1歳〜「ぷにぷに おとだま」— 音高×大きさ・空気圧の物理因果・ネット越えハーモニー・8音なぞり木琴 */
export function OtodamaToy({ speed, onCycleSpeed, onExit, onUnlockStamp, onMilestone }: Props) {
  const speedRef = useRef<PlaySpeed>(speed)
  speedRef.current = speed
  const [balls, setBalls] = useState<PhysicsBall[]>(() => createOtodamaBalls())
  const [netWave, setNetWave] = useState(0)
  const [ripples, setRipples] = useState<Ripple[]>([])
  const [touches, setTouches] = useState(0)
  const [pumpPressed, setPumpPressed] = useState(false)
  const [pumpLineTo, setPumpLineTo] = useState<{ x: number; y: number } | null>(null)
  const [activeNote, setActiveNote] = useState<number | null>(null)
  const [songMode, setSongMode] = useState<SongMode>('free')
  const [songStep, setSongStep] = useState(0)
  const [ringIdx, setRingIdx] = useState(0)
  const { pops, pop } = usePopBursts()

  const arenaRef = useRef<HTMLDivElement | null>(null)
  const xyloRef = useRef<HTMLElement | null>(null)
  const ballsRef = useRef<PhysicsBall[]>(balls)
  const netWaveRef = useRef(0)
  const dragMapRef = useRef<Map<number, { ballId: number; lastX: number; lastY: number; lastT: number }>>(new Map())
  const rippleIdRef = useRef(0)
  const touchedRef = useRef(0)
  const pumpCountRef = useRef(0)
  const xyloPointerRef = useRef<number | null>(null)
  const lastSlideNoteRef = useRef<number | null>(null)
  const noteTimerRef = useRef<number | null>(null)
  const songModeRef = useRef<SongMode>('free')
  const songStepRef = useRef(0)
  const ringIdxRef = useRef(0)
  const ringHitsRef = useRef(0)
  const activeRafRef = useRef(true)

  songModeRef.current = songMode
  songStepRef.current = songStep
  ringIdxRef.current = ringIdx

  const hasFlatBall = balls.some((b) => b.air < 0.76)
  const guideNote = songMode === 'free' ? null : SONGS[songMode][songStep]
  const [ringX, ringY] = RING_SPOTS[ringIdx % RING_SPOTS.length]

  useEffect(() => {
    playVoice('otodamaStart')
    return () => {
      if (noteTimerRef.current != null) window.clearTimeout(noteTimerRef.current)
    }
  }, [])

  const addRipple = (x: number, y: number, color: string) => {
    const id = ++rippleIdRef.current
    setRipples((prev) => [...prev.slice(-6), { id, x, y, color }])
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id))
    }, 520)
  }

  const flashNote = (noteIndex: number) => {
    setActiveNote(noteIndex)
    if (noteTimerRef.current != null) window.clearTimeout(noteTimerRef.current)
    noteTimerRef.current = window.setTimeout(() => setActiveNote(null), 280)
  }

  const advanceSongIfMatched = (noteIndex: number) => {
    const mode = songModeRef.current
    if (mode === 'free') return
    const seq = SONGS[mode]
    if (seq[songStepRef.current] !== noteIndex) return
    playKalimba(noteIndex, 0.14, 0.04)
    const nextStep = songStepRef.current + 1
    if (nextStep >= seq.length) {
      playCelebrateChime()
      pop(50, 32, 'かんそう！', true)
      SCALE_NOTES.forEach((n, idx) => {
        window.setTimeout(() => playMarimba(n.index, 0.2), idx * 55)
      })
      ballsRef.current = ballsRef.current.map((b) => ({
        ...b,
        vy: -22,
        mood: 'proud',
        squishTimer: 0.45,
      }))
      activeRafRef.current = true
      setBalls(ballsRef.current)
      setSongStep(0)
      songStepRef.current = 0
    } else {
      setSongStep(nextStep)
      songStepRef.current = nextStep
    }
  }

  const triggerScaleKey = (noteIndex: number) => {
    unlockToyAudio()
    softBuzz(8)
    playMarimba(noteIndex, 0.3)
    flashNote(noteIndex)
    activeRafRef.current = true
    const hit = ballsRef.current.find((b) => b.note === noteIndex)
    if (hit) {
      addRipple(hit.x, hit.y, BALL_PALETTES[hit.color].fill)
      pop(hit.x, hit.y - 8, SCALE_NOTES[noteIndex].shortLabel)
      ballsRef.current = ballsRef.current.map((b) =>
        b.note === noteIndex
          ? { ...b, vy: b.air < 0.76 ? -4 : OTODAMA_SPEED_CONFIG[speedRef.current].hopVy, mood: 'pop', squishTimer: 0.32 }
          : b,
      )
      setBalls(ballsRef.current)
    }
    advanceSongIfMatched(noteIndex)
  }

  const xyloIndexFromClientX = (clientX: number): number | null => {
    const rect = xyloRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return null
    return Math.max(0, Math.min(7, Math.floor(((clientX - rect.left) / rect.width) * 8)))
  }

  const cycleSongMode = () => {
    unlockToyAudio()
    const next = SONG_ORDER[(SONG_ORDER.indexOf(songMode) + 1) % SONG_ORDER.length]
    setSongMode(next)
    setSongStep(0)
    songStepRef.current = 0
  }

  // 60fps 物理ループ（全停止時は setBalls をスキップして省電力）
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const loop = (now: number) => {
      if (document.hidden) {
        last = now
        raf = requestAnimationFrame(loop)
        return
      }
      const dt = (now - last) / 1000
      last = now
      const moving =
        activeRafRef.current ||
        Math.abs(netWaveRef.current) > 0.005 ||
        ballsRef.current.some((b) => b.dragging || b.squishTimer > 0 || Math.hypot(b.vx, b.vy) > 0.14)
      if (!moving) {
        raf = requestAnimationFrame(loop)
        return
      }
      const res = stepOtodama(ballsRef.current, dt, speedRef.current)
      ballsRef.current = res.balls
      netWaveRef.current = (netWaveRef.current + res.netImpulse * 0.9) * Math.pow(0.03, Math.min(0.05, dt))

      // 浮遊シャボンリング接触チェック
      const [rx, ry] = RING_SPOTS[ringIdxRef.current % RING_SPOTS.length]
      const ringHit = res.balls.find((b) => (b.dragging || Math.hypot(b.vx, b.vy) > 5) && Math.hypot(b.x - rx, b.y - ry) < 13)
      if (ringHit) {
        ringHitsRef.current += 1
        playMarimba(ringHit.note, 0.24)
        playKalimba(ringHit.note, 0.22, 0.05)
        addRipple(rx, ry, '#FAD860')
        if (songModeRef.current === 'free' && ringHitsRef.current % 3 === 0) {
          playMarimba(0, 0.2)
          playMarimba(2, 0.18)
          playMarimba(4, 0.2)
          pop(50, 38, 'キラリン ハーモニー♪', true)
          res.balls = res.balls.map((b) => ({ ...b, vy: -18, mood: 'proud', squishTimer: 0.36 }))
        } else {
          pop(rx, ry - 4, 'キラリン♪', true)
        }
        const nextIdx = (ringIdxRef.current + 1) % RING_SPOTS.length
        ringIdxRef.current = nextIdx
        setRingIdx(nextIdx)
      }

      for (const ev of res.events) {
        if (ev.type === 'collide') {
          playMarimba(ev.noteA, 0.16)
          if (ev.noteB != null) playMarimba(ev.noteB, 0.14)
          addRipple(ev.x, ev.y, '#FFFDF8')
          pop(ev.x, ev.y, 'こつん♪')
        } else if (ev.type === 'net_cross') {
          playNetWhoosh(0.14)
          addRipple(ev.x, 50, '#FAD860')
          pop(ev.x, 47, 'ふわっ♪')
        }
      }

      const stillMoving =
        Math.abs(netWaveRef.current) > 0.005 ||
        res.balls.some((b) => b.dragging || b.squishTimer > 0 || Math.hypot(b.vx, b.vy) > 0.14)
      activeRafRef.current = stillMoving
      setBalls(res.balls)
      setNetWave(netWaveRef.current)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [pop])

  const toPct = (clientX: number, clientY: number) => {
    const rect = arenaRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 50, y: 50 }
    return {
      x: Math.max(12, Math.min(88, ((clientX - rect.left) / rect.width) * 100)),
      y: Math.max(12, Math.min(86, ((clientY - rect.top) / rect.height) * 100)),
    }
  }

  const downBall = (id: number, e: PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    if (isPalmEdgeTouch(e.clientX, window.innerWidth)) return
    unlockToyAudio()
    softBuzz(10)
    const target = ballsRef.current.find((b) => b.id === id)
    if (!target) return

    activeRafRef.current = true
    const isFlat = target.air < 0.76
    if (isFlat) {
      playPeko(0.24)
      pop(target.x, target.y - 8, 'ぺこっ…')
    } else {
      playPuni(0.88 + target.note * 0.05, 0.2)
      playMarimba(target.note, 0.28)
      pop(target.x, target.y - 8, 'ぽよん♪')
    }
    flashNote(target.note)
    addRipple(target.x, target.y, BALL_PALETTES[target.color].fill)

    const pos = toPct(e.clientX, e.clientY)
    dragMapRef.current.set(e.pointerId, { ballId: id, lastX: pos.x, lastY: pos.y, lastT: performance.now() })
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {}

    ballsRef.current = ballsRef.current.map((b) =>
      b.id === id ? { ...b, dragging: true, mood: 'pop', squishTimer: 0.3, vx: 0, vy: 0 } : b,
    )
    setBalls(ballsRef.current)

    touchedRef.current += 1
    setTouches(touchedRef.current)
    advanceSongIfMatched(target.note)
    if (touchedRef.current % 8 === 0 && ballsRef.current.every((b) => b.air >= 0.85)) {
      const pick = ballsRef.current.find((b) => !b.dragging && b.id !== id)
      if (pick) {
        ballsRef.current = ballsRef.current.map((b) => (b.id === pick.id ? { ...b, air: 0.62 } : b))
        setBalls(ballsRef.current)
      }
    }
    if (touchedRef.current === 5) playVoice('otodamaHappy')
    if (touchedRef.current === 8) {
      onUnlockStamp('otodama_touch')
      onMilestone('otodama_touch', 'はじめて おとだまを ぷにぷにした日')
    }
  }

  const moveBall = (e: PointerEvent<HTMLButtonElement>) => {
    const d = dragMapRef.current.get(e.pointerId)
    if (!d) return
    activeRafRef.current = true
    const pos = toPct(e.clientX, e.clientY)
    const now = performance.now()
    const dt = Math.max(0.012, (now - d.lastT) / 1000)
    const maxFlick = OTODAMA_SPEED_CONFIG[speedRef.current].maxFlick
    const vx = Math.max(-maxFlick, Math.min(maxFlick, (pos.x - d.lastX) / dt))
    const vy = Math.max(-maxFlick, Math.min(maxFlick, (pos.y - d.lastY) / dt))
    d.lastX = pos.x
    d.lastY = pos.y
    d.lastT = now
    ballsRef.current = ballsRef.current.map((b) =>
      b.id === d.ballId ? { ...b, x: pos.x, y: pos.y, vx, vy } : b,
    )
  }

  const upBall = (e: PointerEvent<HTMLButtonElement>) => {
    const d = dragMapRef.current.get(e.pointerId)
    if (!d) return
    dragMapRef.current.delete(e.pointerId)
    activeRafRef.current = true
    ballsRef.current = ballsRef.current.map((b) => {
      if (b.id !== d.ballId) return b
      const mult = b.air < 0.76 ? 0.35 : 1
      const nudge = OTODAMA_SPEED_CONFIG[speedRef.current].tapNudge
      return {
        ...b,
        dragging: false,
        vx: (Math.hypot(b.vx, b.vy) < 4 ? (Math.random() - 0.5) * nudge : b.vx) * mult,
        vy: (Math.hypot(b.vx, b.vy) < 4 ? (Math.random() - 0.5) * nudge : b.vy) * mult,
      }
    })
  }

  const pressPump = (e: PointerEvent) => {
    e.stopPropagation()
    unlockToyAudio()
    softBuzz(14)
    activeRafRef.current = true
    setPumpPressed(true)
    pumpCountRef.current += 1
    const res = pumpLowestAirBall(ballsRef.current)
    ballsRef.current = res.balls
    const target = res.balls.find((b) => b.id === res.targetId)
    if (target) {
      setPumpLineTo({ x: target.x, y: target.y })
      addRipple(target.x, target.y, '#FAD860')
      pop(target.x, target.y - 8, res.fullBurst ? 'ぷっくり♪' : 'シュポッ！', res.fullBurst)
    }
    playAirPumpShupo(res.newAir)
    if (res.fullBurst) {
      playCelebrateChime()
      playVoice('otodamaPump')
      onUnlockStamp('otodama_pump')
      onMilestone('otodama_pump', 'くうきいれで ボールを ぷっくりさせた日')
    }
    window.setTimeout(() => {
      setPumpPressed(false)
      setPumpLineTo(null)
    }, 340)
  }

  return (
    <main className="toy-screen otodama-screen">
      <header className="toy-header">
        <HoldBackButton onExit={onExit} />
        <button
          type="button"
          className={`otodama-song-btn ${songMode !== 'free' ? 'is-on' : ''}`}
          onClick={cycleSongMode}
          aria-label={`おうたモード：${SONG_LABELS[songMode]}`}
        >
          {SONG_LABELS[songMode]}
          {songMode !== 'free' && ` ${songStep + 1}/${SONGS[songMode].length}`}
        </button>
        <span className="toy-pill-badge" aria-label={`さわったかいすう ${touches}`}>
          {touches}
        </span>
      </header>

      <EdTechBadge text="音の高低と大きさ・空気とはずみ" speed={speed} onCycleSpeed={onCycleSpeed} />

      <section
        className="otodama-xylophone"
        ref={xyloRef}
        aria-label="ドレミファソラシド もっきん"
        onPointerDown={(e) => {
          e.stopPropagation()
          const idx = xyloIndexFromClientX(e.clientX)
          if (idx == null) return
          xyloPointerRef.current = e.pointerId
          lastSlideNoteRef.current = idx
          try {
            e.currentTarget.setPointerCapture(e.pointerId)
          } catch {}
          triggerScaleKey(idx)
        }}
        onPointerMove={(e) => {
          if (xyloPointerRef.current !== e.pointerId) return
          const idx = xyloIndexFromClientX(e.clientX)
          if (idx == null || idx === lastSlideNoteRef.current) return
          lastSlideNoteRef.current = idx
          triggerScaleKey(idx)
        }}
        onPointerUp={(e) => {
          if (xyloPointerRef.current === e.pointerId) {
            xyloPointerRef.current = null
            lastSlideNoteRef.current = null
          }
        }}
        onPointerCancel={() => {
          xyloPointerRef.current = null
          lastSlideNoteRef.current = null
        }}
      >
        {SCALE_NOTES.map((n) => (
          <button
            key={n.index}
            type="button"
            className={`xylo-key k-${n.index} ${activeNote === n.index ? 'is-active' : ''} ${guideNote === n.index ? 'is-guide' : ''}`}
            aria-label={n.ariaLabel}
            onClick={(e) => {
              if (e.detail === 0) triggerScaleKey(n.index)
            }}
          >
            <span>{n.shortLabel}</span>
          </button>
        ))}
      </section>

      <section className="otodama-arena omni-surface" ref={arenaRef} aria-label="おとだま コート">
        {guideNote != null && (
          <div className="otodama-next-pill" aria-live="polite">
            つぎ：<b>{SCALE_NOTES[guideNote].shortLabel}</b>
          </div>
        )}
        <div className="otodama-court-lines" aria-hidden="true">
          <div className="oc-service-top" />
          <div className="oc-service-bottom" />
          <div className="oc-center" />
        </div>

        {/* 揺れるネット（白帯＋支柱） */}
        <div className="otodama-net-wrap" aria-hidden="true">
          <SpringNetSvg wave={netWave} />
        </div>

        {/* 弾いて当てる浮遊シャボンリング */}
        <span className="otodama-target-ring" style={{ left: `${ringX}%`, top: `${ringY}%` }} aria-hidden="true">
          <StarIcon size={20} fill="#FAD860" stroke="#8C6D4E" />
        </span>

        {/* 空気入れから赤ポチへ伸びるエアストリーム */}
        {pumpLineTo && (
          <svg className="pump-hose-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path
              d={`M84 86 Q66 78 ${pumpLineTo.x} ${pumpLineTo.y - 4}`}
              fill="none"
              stroke="#FFFDF8"
              strokeWidth="1.6"
              strokeDasharray="2.4 2"
              strokeLinecap="round"
            />
          </svg>
        )}

        {ripples.map((r) => (
          <span
            key={r.id}
            className="otodama-ripple"
            style={{ left: `${r.x}%`, top: `${r.y}%`, borderColor: r.color }}
            aria-hidden="true"
          />
        ))}

        {balls.map((b) => {
          const deflated = Math.max(0, Math.min(1, (1 - b.air) * 2.1))
          const pitchSize = Math.round(78 - b.note * 3.2)
          return (
            <button
              key={b.id}
              type="button"
              className={`otodama-ball ${b.squishTimer > 0 ? 'is-squish' : ''} ${guideNote === b.note ? 'is-guide' : ''} ${b.air < 0.76 ? 'is-flat' : ''}`}
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                transform: `translate(-50%, -50%) scale(${0.88 + b.air * 0.14})`,
              }}
              aria-label={`${b.label}の ボール`}
              onPointerDown={(e) => downBall(b.id, e)}
              onPointerMove={moveBall}
              onPointerUp={upBall}
              onPointerCancel={upBall}
            >
              <SoftBallSvg color={b.color} mood={b.mood} size={pitchSize} deflated={deflated} />
              <span className="otodama-note-pill">{b.air < 0.76 ? 'ぺこっ' : b.label}</span>
            </button>
          )
        })}

        <OnomatopoeiaLayer items={pops} />

        <button
          type="button"
          className={`otodama-pump-btn ${pumpPressed ? 'is-down' : ''} ${hasFlatBall ? 'is-needed' : ''}`}
          onPointerDown={pressPump}
          aria-label="くうきいれ"
        >
          <PumpSvg pressed={pumpPressed} />
          <span>くうきいれ</span>
        </button>
      </section>
    </main>
  )
}
