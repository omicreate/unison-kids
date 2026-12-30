import { useState } from 'react'
import type { SoundMode } from '../audio/toyAudio'
import type { KidsProgress } from '../core/storage'
import './parents.css'

interface Props {
  progress: KidsProgress
  onClose: () => void
  onChangeSound: (mode: SoundMode) => void
  onChangeBedtime: (min: 0 | 5 | 10 | 15) => void
  onPreviewBedtime: () => void
  onReset: () => void
}

const SOUND_OPTS: { value: SoundMode; label: string }[] = [
  { value: 'voice_and_sound', label: 'こえ＋おと' },
  { value: 'sound_only', label: 'おとだけ' },
  { value: 'silent', label: 'おとオフ' },
]

const BEDTIME_OPTS: { value: 0 | 5 | 10 | 15; label: string }[] = [
  { value: 0, label: 'オフ' },
  { value: 5, label: '5分' },
  { value: 10, label: '10分' },
  { value: 15, label: '15分' },
]

/** おうちのかた向け設定＆成長きろく帳（ParentGate 通過後のみ表示・外部リンクなし） */
export function ParentsModal({ progress, onClose, onChangeSound, onChangeBedtime, onPreviewBedtime, onReset }: Props) {
  const [confirmReset, setConfirmReset] = useState(false)
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="おうちのかたへ">
      <div className="modal-card parents-card">
        <div className="par-top">
          <h2>おうちのかたへ</h2>
          <button type="button" className="btn-soft par-close" onClick={onClose}>
            とじる
          </button>
        </div>

        <p className="par-lead">
          広告ゼロ・子ども画面内の外部リンクゼロ・端末内保存のみ。安心して手渡せるよう設計しています。
        </p>

        <section className="par-block">
          <h3>おと・こえの せってい</h3>
          <div className="par-seg">
            {SOUND_OPTS.map((o) => (
              <button
                key={o.value}
                type="button"
                className={progress.soundMode === o.value ? 'is-on' : ''}
                onClick={() => onChangeSound(o.value)}
              >
                {o.label}
              </button>
            ))}
          </div>
        </section>

        <section className="par-block">
          <h3>おやすみタイマー（泣かずに おしまい）</h3>
          <div className="par-seg">
            {BEDTIME_OPTS.map((o) => (
              <button
                key={o.value}
                type="button"
                className={progress.bedtimeMinutes === o.value ? 'is-on' : ''}
                onClick={() => onChangeBedtime(o.value)}
              >
                {o.label}
              </button>
            ))}
          </div>
          <button type="button" className="btn-soft par-preview-btn" onClick={onPreviewBedtime}>
            おやすみ おふとん画面を ためす
          </button>
        </section>

        <section className="par-block">
          <h3>おやこ成長きろく帳</h3>
          <p className="par-small">
            あそんだ回数：おとだま {progress.playCounts.otodama}回 ／ かごぽん {progress.playCounts.kago}回 ／ まねっこ {progress.playCounts.manekko}回 ／ ころころラリー {progress.playCounts.oyako}回
          </p>
          {progress.milestones.length === 0 ? (
            <p className="par-empty">遊ぶと、はじめてできた日のきろくがここに残ります。</p>
          ) : (
            <ul className="par-milestones">
              {progress.milestones.map((m) => (
                <li key={m.id}>
                  <span>{m.title}</span>
                  <b>{m.firstDate}</b>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="par-block">
          <h3>ホーム画面に ついかする</h3>
          <p className="par-small">
            <b>iPhone / iPad（Safari）</b>：下の「共有」→「ホーム画面に追加」<br />
            <b>Android（Chrome）</b>：右上の「⋮」→「ホーム画面に追加」
          </p>
        </section>

        <section className="par-block par-danger">
          {!confirmReset ? (
            <button type="button" className="par-reset-btn" onClick={() => setConfirmReset(true)}>
              スタンプと きろくを けす
            </button>
          ) : (
            <div className="par-confirm-row">
              <span>ほんとうに けしますか？</span>
              <button
                type="button"
                className="par-reset-btn is-confirm"
                onClick={() => {
                  setConfirmReset(false)
                  onReset()
                }}
              >
                けす
              </button>
              <button type="button" className="par-cancel-btn" onClick={() => setConfirmReset(false)}>
                やめる
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
