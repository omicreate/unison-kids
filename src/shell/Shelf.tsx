import { unlockToyAudio } from '../audio/toyAudio'
import type { SoundMode } from '../audio/toyAudio'
import { playVoice } from '../audio/voice'
import type { ToyId } from '../core/storage'
import { STAMP_DEFS } from '../core/storage'
import { BookIcon, GearParentIcon, SoundModeIcon, UnisonKidsLogo } from '../ui/Icons'
import { SoftBallSvg } from '../ui/SoftBallSvg'
import { SoftRacketSvg } from '../ui/SoftTennisArt'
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

/** 1〜6さいのおもちゃ箱の棚（広告ゼロ・外部リンクゼロ・4つのミニジオラマで遊びが0.5秒で伝わる） */
export function Shelf({ stampCount, soundMode, onOpenToy, onOpenStamps, onOpenParents, onCycleSound }: Props) {
  return (
    <main className="toy-screen shelf-screen">
      <header className="shelf-header">
        <button
          type="button"
          className="shelf-logo-btn"
          aria-label="UNISON KIDS"
          onClick={() => {
            unlockToyAudio()
            playVoice('welcome')
          }}
        >
          <UnisonKidsLogo />
        </button>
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
        <p className="shelf-sub">1〜6さい・広告ゼロ・オフライン知育</p>
        <h1 className="shelf-title">きょうは どの おもちゃで あそぶ？</h1>
      </section>

      <section className="shelf-grid" aria-label="おもちゃの 4つのはこ">
        <button type="button" className="toy-card is-white" onClick={() => onOpenToy('otodama')}>
          <span className="toy-skill">音感・科学</span>
          <span className="toy-age">1さい〜</span>
          <div className="toy-art diorama-otodama" aria-hidden="true">
            <SoftBallSvg color="white" mood="happy" size={62} />
            <svg width="46" height="44" viewBox="0 0 46 44" className="dio-prop">
              <rect x="3" y="18" width="10" height="22" rx="4" fill="#FAD860" stroke="#8C6D4E" strokeWidth="2" />
              <rect x="17" y="13" width="10" height="27" rx="4" fill="#F49B92" stroke="#8C6D4E" strokeWidth="2" />
              <rect x="31" y="8" width="10" height="32" rx="4" fill="#84C7D0" stroke="#8C6D4E" strokeWidth="2" />
              <circle cx="8" cy="24" r="1.8" fill="#FFFDF8" />
              <circle cx="22" cy="19" r="1.8" fill="#FFFDF8" />
              <circle cx="36" cy="14" r="1.8" fill="#FFFDF8" />
            </svg>
          </div>
          <strong className="toy-name">ぷにぷに おとだま</strong>
          <span className="toy-desc">おとの たかさ・はずむ ふしぎ</span>
        </button>

        <button type="button" className="toy-card is-yellow" onClick={() => onOpenToy('kago')}>
          <span className="toy-skill">数・分類</span>
          <span className="toy-age">2さい〜</span>
          <div className="toy-art diorama-kago" aria-hidden="true">
            <svg width="96" height="68" viewBox="0 0 96 68">
              <path d="M18 28 Q34 4 50 28" fill="none" stroke="#8C6D4E" strokeWidth="2.2" strokeDasharray="3 3" opacity="0.55" />
              <rect x="36" y="34" width="44" height="22" rx="5" fill="#DFC39F" stroke="#7E6142" strokeWidth="2.4" />
              <rect x="33" y="30" width="50" height="6" rx="3" fill="#FFFDF8" stroke="#7E6142" strokeWidth="2" />
              <circle cx="48" cy="45" r="5" fill="#FFFFFF" stroke="#8C6D4E" strokeWidth="1.5" />
              <circle cx="62" cy="45" r="5" fill="#FAD860" stroke="#8C6D4E" strokeWidth="1.5" />
              <line x1="42" y1="56" x2="40" y2="62" stroke="#8F9796" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="74" y1="56" x2="76" y2="62" stroke="#8F9796" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="40" cy="63" r="2.8" fill="#4A443F" />
              <circle cx="76" cy="63" r="2.8" fill="#4A443F" />
            </svg>
            <div className="dio-kago-ball">
              <SoftBallSvg color="yellow" mood="proud" size={44} />
            </div>
          </div>
          <strong className="toy-name">
            いろ・かず<br />かごぽん！
          </strong>
          <span className="toy-desc">いろわけ・5と10の かずあそび</span>
        </button>

        <button type="button" className="toy-card is-sky" onClick={() => onOpenToy('manekko')}>
          <span className="toy-skill">耳と記憶</span>
          <span className="toy-age">3さい〜</span>
          <div className="toy-art diorama-manekko" aria-hidden="true">
            <SoftRacketSvg frameColor="#84C7D0" frameStroke="#3C6B73" accentColor="#FAD860" angle={-22} size={66} />
            <div className="dio-manekko-ball">
              <SoftBallSvg color="sky" mood="pop" size={46} />
            </div>
          </div>
          <strong className="toy-name">まねっこ リズム</strong>
          <span className="toy-desc">きいて おぼえる リズムまねっこ</span>
        </button>

        <button type="button" className="toy-card is-coral" onClick={() => onOpenToy('oyako')}>
          <span className="toy-skill">空間・協応</span>
          <span className="toy-age">おやこ</span>
          <div className="toy-art diorama-oyako" aria-hidden="true">
            <div className="dio-racket-top">
              <SoftRacketSvg frameColor="#F49B92" frameStroke="#824A44" accentColor="#FAD860" angle={195} size={52} />
            </div>
            <div className="dio-rally-ball">
              <SoftBallSvg color="coral" mood="happy" size={38} />
            </div>
            <div className="dio-racket-bot">
              <SoftRacketSvg frameColor="#FAD860" frameStroke="#8E6C18" accentColor="#84C7D0" angle={18} size={52} />
            </div>
          </div>
          <strong className="toy-name">ころころ ラリー</strong>
          <span className="toy-desc">トン・パーン！ おやこラリー</span>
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
