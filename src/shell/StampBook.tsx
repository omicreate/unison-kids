import { useState } from 'react'
import { playStampPon, unlockToyAudio } from '../audio/toyAudio'
import { STAMP_DEFS } from '../core/storage'
import type { StampId } from '../core/storage'
import { HoldBackButton } from '../ui/HoldBackButton'
import { StampArt } from '../ui/StampIllustrations'
import './stampbook.css'

interface Props {
  unlocked: StampId[]
  onBack: () => void
}

/** 点数競争なしの「スタンプ えほん」— 12種すべての専用イラスト印鑑 */
export function StampBook({ unlocked, onBack }: Props) {
  const [popId, setPopId] = useState<string | null>(null)
  const [note, setNote] = useState('あつめた スタンプを ぽんっと おしてみよう')

  const tap = (id: StampId, label: string, hint: string, howTo: string, has: boolean) => {
    unlockToyAudio()
    if (!has) {
      setNote(`ヒント：${howTo}`)
      return
    }
    playStampPon()
    setPopId(id)
    setNote(`「${label}」 — ${hint}`)
    window.setTimeout(() => setPopId(null), 420)
  }

  return (
    <main className="toy-screen stamp-screen">
      <header className="toy-header">
        <HoldBackButton onExit={onBack} />
        <span className="toy-pill-title">スタンプ えほん</span>
        <span className="toy-pill-badge">
          {unlocked.length} / {STAMP_DEFS.length}
        </span>
      </header>

      <p className="stamp-note" aria-live="polite">
        {note}
      </p>

      <section className="stamp-grid" aria-label="あつめた スタンプ いちらん">
        {STAMP_DEFS.map((st) => {
          const has = unlocked.includes(st.id)
          return (
            <button
              key={st.id}
              type="button"
              className={`stamp-cell ${has ? 'is-got' : ''} ${popId === st.id ? 'is-pop' : ''}`}
              onClick={() => tap(st.id, st.label, st.hint, st.howTo, has)}
              aria-label={has ? st.label : `まだ とっていない スタンプ：${st.howTo}`}
            >
              <span
                className="stamp-circle"
                style={{
                  background: has ? `${st.color}38` : '#EAE2D3',
                  borderColor: has ? st.color : '#C7B8A2',
                }}
              >
                <StampArt id={st.id} unlocked={has} />
              </span>
              <span className="stamp-label">{has ? st.label : '？？？'}</span>
            </button>
          )
        })}
      </section>
    </main>
  )
}
