import { useEffect, useRef, useState } from 'react'
import { BackArrowIcon } from './Icons'
import './ui.css'

interface Props {
  onExit: () => void
  label?: string
}

const HOLD_MS = 620

/** 幼児の誤タップで抜けない「ながおしで もどる」（2回タップ・Escape対応、単タップでヒント表示） */
export function HoldBackButton({ onExit, label = 'ながおしで もどる' }: Props) {
  const [ratio, setRatio] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef<number>(0)
  const lastTapRef = useRef<number>(0)
  const hintTimerRef = useRef<number | null>(null)
  const exitedRef = useRef(false)

  const clear = (releasedEarly = false) => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
    setRatio(0)
    if (releasedEarly && !exitedRef.current) {
      setShowHint(true)
      if (hintTimerRef.current != null) window.clearTimeout(hintTimerRef.current)
      hintTimerRef.current = window.setTimeout(() => setShowHint(false), 1000)
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExit()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
      if (hintTimerRef.current != null) window.clearTimeout(hintTimerRef.current)
    }
  }, [onExit])

  const begin = () => {
    const now = performance.now()
    if (now - lastTapRef.current < 420) {
      exitedRef.current = true
      clear(false)
      onExit()
      return
    }
    lastTapRef.current = now
    exitedRef.current = false
    startRef.current = now
    setShowHint(false)
    const tick = (t: number) => {
      const r = Math.min(1, (t - startRef.current) / HOLD_MS)
      setRatio(r)
      if (r >= 1) {
        exitedRef.current = true
        clear(false)
        onExit()
      } else {
        rafRef.current = requestAnimationFrame(tick)
      }
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  const circum = 2 * Math.PI * 15

  return (
    <button
      type="button"
      className="hold-back-btn"
      aria-label={label}
      onPointerDown={(e) => {
        e.stopPropagation()
        begin()
      }}
      onPointerUp={() => clear(ratio > 0 && !exitedRef.current)}
      onPointerCancel={() => clear(false)}
      onPointerLeave={() => clear(false)}
    >
      <span className="hold-icon-wrap" aria-hidden="true">
        <svg className="hold-ring" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(199,169,135,0.35)" strokeWidth="3.2" />
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            stroke="#629375"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray={circum}
            strokeDashoffset={circum * (1 - ratio)}
            transform="rotate(-90 18 18)"
          />
        </svg>
        <BackArrowIcon size={18} />
      </span>
      <span className="hold-back-hint">{ratio > 0.05 ? 'そのまま…' : showHint ? 'ながおし' : 'もどる'}</span>
    </button>
  )
}
