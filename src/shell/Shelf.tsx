import type { SoundMode } from '../audio/toyAudio'
import type { ToyId } from '../core/storage'
import { STAMP_DEFS } from '../core/storage'
import { BookIcon, GearParentIcon, SoundModeIcon, UnisonKidsLogo } from '../ui/Icons'
import { SoftBallSvg } from '../ui/SoftBallSvg'
import './shelf.css'

interface Props {
  stampCount: number
  soundMode: SoundMode
  onOpenToy: (toy: ToyId) => void
  onOpenStamps: () => void
  onOpenParents: () => void
  onCycleSound: () => void
}

const SOUND_LABELS: Record<SoundMode, string> = {
  voice_and_sound: 'こえ＋おと',
  sound_only: 'おとだけ',
  silent: 'おとオフ',
}

/** 1〜6さいのおもちゃ箱の棚（広告ゼロ・外部リンクゼロ） */
export function Shelf({ stampCount, soundMode, onOpenToy, onOpenStamps, onOpenParents, onCycleSound }: Props) {
  return (
    <main className="toy-screen shelf-screen">
      <header className="shelf-header">
        <UnisonKidsLogo />
        <div className="shelf-actions">
          <button
            type="button"
            className="shelf-icon-pill"
            onClick={onCycleSound}
            aria-label={`おとの せってい：${SOUND_LABELS[soundMode]}`}
          >
            <SoundModeIcon mode={soundMode} size={18} />
            <span>{SOUND_LABELS[soundMode]}</span>
          </button>
          <button
            type="button"
            className="shelf-icon-pill is-parent"
            onClick={onOpenParents}
            aria-label="おうちのかたへ"
          >
            <GearParentIcon size={17} />
            <span>おうち</span>
          </button>
        </div>
      </header>

      <section className="shelf-hero" aria-label="ようこそ">
        <p className="shelf-sub">1〜6さい・広告ゼロ・オフライン</p>
        <h1 className="shelf-title">きょうは どの おもちゃで あそぶ？</h1>
      </section>

      <section className="shelf-grid" aria-label="おもちゃの 4つのはこ">
        <button type="button" className="toy-card is-white" onClick={() => onOpenToy('otodama')}>
          <span className="toy-age">1さい〜</span>
          <div className="toy-art">
            <SoftBallSvg color="white" mood="happy" size={76} />
          </div>
          <strong className="toy-name">ぷにぷに おとだま</strong>
          <span className="toy-desc">ドレミで ぽよん・くうきいれ</span>
        </button>

        <button type="button" className="toy-card is-yellow" onClick={() => onOpenToy('kago')}>
          <span className="toy-age">2さい〜</span>
          <div className="toy-art">
            <SoftBallSvg color="yellow" mood="proud" size={76} />
          </div>
          <strong className="toy-name">
            いろ・かず<br />かごぽん！
          </strong>
          <span className="toy-desc">10こ そろえて おかたづけ</span>
        </button>

        <button type="button" className="toy-card is-sky" onClick={() => onOpenToy('manekko')}>
          <span className="toy-age">3さい〜</span>
          <div className="toy-art">
            <SoftBallSvg color="sky" mood="pop" size={76} />
          </div>
          <strong className="toy-name">まねっこ リズム</strong>
          <span className="toy-desc">おとを まねして・じゆうに</span>
        </button>

        <button type="button" className="toy-card is-coral" onClick={() => onOpenToy('oyako')}>
          <span className="toy-age">おやこ</span>
          <div className="toy-art">
            <SoftBallSvg color="coral" mood="happy" size={76} />
          </div>
          <strong className="toy-name">ころころ ラリー</strong>
          <span className="toy-desc">2にんで なんかい つづくかな</span>
        </button>
      </section>

      <footer className="shelf-footer">
        <button type="button" className="stamp-shelf-btn" onClick={onOpenStamps}>
          <BookIcon size={24} />
          <span>スタンプ えほん</span>
          <b className="stamp-count">
            {stampCount} / {STAMP_DEFS.length}
          </b>
        </button>
      </footer>
    </main>
  )
}
