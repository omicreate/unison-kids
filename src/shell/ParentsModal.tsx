import { useState } from 'react'
import type { SoundMode } from '../audio/toyAudio'
import { PLAY_SPEED_LABELS, PLAY_SPEED_ORDER } from '../core/storage'
import type { KidsProgress, PlaySpeed } from '../core/storage'
import './parents.css'

interface Props {
  progress: KidsProgress
  canInstallPwa?: boolean
  onInstallPwa?: () => void
  onClose: () => void
  onChangeSound: (mode: SoundMode) => void
  onChangeSpeed: (speed: PlaySpeed) => void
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
export function ParentsModal({ progress, canInstallPwa, onInstallPwa, onClose, onChangeSound, onChangeSpeed, onChangeBedtime, onPreviewBedtime, onReset }: Props) {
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
          <h3>4つのおもちゃで そだつ力（知育のしくみ）</h3>
          <div className="par-guide-list">
            <article className="par-guide-item">
              <b>1. ぷにぷに おとだま（1さい〜｜音感と科学の芽）</b>
              <p>低い音は大きく、高い音は小さく並びます。空気が抜けた軟式ボールは弾まず、空気を入れると高く弾んで澄んだ音が鳴る因果を指先で発見できます。</p>
              <span>声かけ：「ぺこぺこの ボールさん、くうきで 元気にしてあげよう！」</span>
            </article>
            <article className="par-guide-item">
              <b>2. いろ・かず かごぽん！（2さい〜｜分類と「5のまとまり」）</b>
              <p>木の10マス枠で「5のまとまり」を目でとらえ、2色/3色分けや「おつかい」で数をぴったり集めます。最後は色別タワーで数くらべができます。</p>
              <span>声かけ：「上の5マスが 埋まったね！ どっちの色が いちばん多いかな？」</span>
            </article>
            <article className="par-guide-item">
              <b>3. おとまね ラリー（3さい〜｜音感とワーキングメモリ）</b>
              <p>コーチが打ったコースと音階を覚えて打ち返すことで、聴覚と空間のワーキングメモリや順番待ちの力を育てます。5つのうたコースから選べ、迷っても3秒後にヒントが光ります。</p>
              <span>声かけ：「よく聞いて、いっしょに ド・ミ・ソ って言いながら押してみよう！」</span>
            </article>
            <article className="par-guide-item">
              <b>4. ぽんぽん ラリー（3〜6さい｜空間予測と「トン→パーン！」）</b>
              <p>落下地点へ先回りする空間予測と、ソフトテニス特有の「1バウンド（トン！）→ 打球（パーン！）」のタイミング合わせを体験できます。ひとりでコーチ対戦・おやこ2人モードを選べ、ラリーが続くとボールの色が変身します。</p>
              <span>声かけ：「地面で『トン！』って弾んだら『パーン！』だよ。声に合わせてみよう！」</span>
            </article>
          </div>
        </section>

        <section className="par-block">
          <h3>うごきの はやさ（年齢にあわせて）</h3>
          <div className="par-seg">
            {PLAY_SPEED_ORDER.map((sp) => (
              <button
                key={sp}
                type="button"
                className={progress.playSpeed === sp ? 'is-on' : ''}
                onClick={() => onChangeSpeed(sp)}
              >
                {PLAY_SPEED_LABELS[sp]}
              </button>
            ))}
          </div>
          <p className="par-small" style={{ marginTop: '6px' }}>
            小さいお子さまがボールを目で追えるよう、はじめは「ゆっくり（1〜3さい向け）」になっています。
          </p>
        </section>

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
            あそんだ回数：おとだま {progress.playCounts.otodama}回 ／ かごぽん {progress.playCounts.kago}回 ／ おとまね {progress.playCounts.manekko}回 ／ ぽんぽんラリー {progress.playCounts.oyako}回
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
          <div className="par-icon-row">
            <img
              src={`${import.meta.env.BASE_URL}apple-touch-icon.png?v=3`}
              alt="UNISON KIDS アプリアイコン"
              className="par-app-icon"
              width={56}
              height={56}
            />
            <div className="par-icon-copy">
              <b>UNISON KIDS</b>
              <span>ホーム画面のアイコン（オフラインでも遊べます）</span>
            </div>
          </div>
          {canInstallPwa && onInstallPwa && (
            <button type="button" className="btn-sage par-install-btn" onClick={onInstallPwa}>
              ホーム画面に インストール
            </button>
          )}
          <p className="par-small">
            <b>iPhone / iPad（Safari）</b>：画面下の「共有（四角から上矢印）」→「ホーム画面に追加」<br />
            <b>Android（Chrome）</b>：右上の「⋮」→「アプリをインストール（ホーム画面に追加）」<br />
            <b>LINE等で開いたとき</b>：右上メニュー →「ブラウザで開く」から追加できます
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
