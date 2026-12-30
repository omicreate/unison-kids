import { useMemo, useState } from 'react'
import './ui.css'

interface Props {
  title?: string
  onPass: () => void
  onCancel: () => void
}

/** おうちのかた確認（やさしいかけ算ゲート） */
export function ParentGate({ title = 'おうちのかた確認', onPass, onCancel }: Props) {
  const [a, b] = useMemo(() => {
    const x = 2 + Math.floor(Math.random() * 5)
    const y = 3 + Math.floor(Math.random() * 5)
    return [x, y]
  }, [])
  const answer = a * b
  const choices = useMemo(() => {
    const set = new Set<number>([answer])
    while (set.size < 4) {
      const cand = answer + (Math.floor(Math.random() * 9) - 4)
      if (cand > 1 && cand !== answer) set.add(cand)
    }
    return [...set].sort((m, n) => m - n)
  }, [answer])
  const [shake, setShake] = useState(false)

  const pick = (v: number) => {
    if (v === answer) {
      onPass()
    } else {
      setShake(true)
      window.setTimeout(() => setShake(false), 380)
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`modal-card gate-card ${shake ? 'is-shake' : ''}`}>
        <h2>{title}</h2>
        <p className="gate-desc">設定をひらくには、こたえをタップしてください。</p>
        <div className="gate-eq" aria-live="polite">
          {a} × {b} ＝ ？
        </div>
        <div className="gate-grid">
          {choices.map((v) => (
            <button key={v} type="button" className="gate-choice" onClick={() => pick(v)}>
              {v}
            </button>
          ))}
        </div>
        <button type="button" className="btn-soft" onClick={onCancel}>
          とじる
        </button>
      </div>
    </div>
  )
}
