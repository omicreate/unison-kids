import { useCallback, useRef, useState } from 'react'
import { PLAY_SPEED_LABELS } from '../core/storage'
import type { PlaySpeed } from '../core/storage'
import { StarIcon } from './Icons'

export interface PopItem {
  id: number
  x: number
  y: number
  text: string
  accent?: boolean
  tilt: number
}

/** 音オフでも手触りとリズムが届く絵本風オノマトペ（最大3件・720ms自動消去） */
export function usePopBursts() {
  const [pops, setPops] = useState<PopItem[]>([])
  const seqRef = useRef(0)

  const pop = useCallback((x: number, y: number, text: string, accent = false) => {
    const id = ++seqRef.current
    const tilt = ((id % 3) - 1) * 4
    setPops((prev) => [...prev.slice(-2), { id, x, y, text, accent, tilt }])
    window.setTimeout(() => {
      setPops((prev) => prev.filter((item) => item.id !== id))
    }, 720)
  }, [])

  return { pops, pop }
}

export function OnomatopoeiaLayer({ items }: { items: PopItem[] }) {
  return (
    <div className="ono-layer" aria-hidden="true">
      {items.map((it) => (
        <span
          key={it.id}
          className={`ono-pop ${it.accent ? 'is-accent' : ''}`}
          style={{
            left: `${it.x}%`,
            top: `${it.y}%`,
            ['--tilt' as string]: `${it.tilt}deg`,
          }}
        >
          {it.accent && <StarIcon size={14} fill="#FAD860" stroke="#8C6D4E" />}
          <span>{it.text}</span>
        </span>
      ))}
    </div>
  )
}

/** 絵本トーンのやさしいゆびガイドSVG（OS絵文字ゼロ・初回操作のアフォーダンス） */
export function FingerGuideSvg({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
      style={{ pointerEvents: 'none', filter: 'drop-shadow(0 4px 6px rgba(46,42,39,0.22))' }}
    >
      <path
        d="M21 8c0-2.6 4.2-2.6 4.2 0v13h2.2c2.2 0 3.2 1.2 3.2 3v1h2c2.1 0 3 1.2 3 2.9v5.4c0 6.2-4.8 10.7-11.1 10.7-5.6 0-9.6-3.1-11.5-8.4l-2.3-6.6c-.7-2 .7-3.8 2.6-3.8 1.3 0 2.3.7 3 2l1.6 3.1V8Z"
        fill="#FFFDF8"
        stroke="#7E6142"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <circle cx="23.1" cy="8.5" r="2" fill="#FAD860" opacity="0.85" />
    </svg>
  )
}

/** 見守る大人に3秒で意図が伝わる控えめ1行知育バッジ（右端ではやさ切替可） */
export function EdTechBadge({
  text,
  speed,
  onCycleSpeed,
}: {
  text: string
  speed?: PlaySpeed
  onCycleSpeed?: () => void
}) {
  return (
    <div className={`edtech-pill ${speed ? 'has-speed' : ''}`} aria-label={`そだつ力：${text}`}>
      <span className="edtech-left">
        <span className="edtech-tag">そだつ力</span>
        <span className="edtech-text">{text}</span>
      </span>
      {speed && onCycleSpeed && (
        <button
          type="button"
          className={`edtech-speed-btn is-${speed}`}
          onClick={onCycleSpeed}
          aria-label={`はやさ：${PLAY_SPEED_LABELS[speed]}`}
        >
          {PLAY_SPEED_LABELS[speed]}
        </button>
      )}
    </div>
  )
}
