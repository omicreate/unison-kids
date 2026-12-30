import { unlockToyAudio } from '../audio/toyAudio'
import type { SoundMode } from '../audio/toyAudio'
import { playVoice } from '../audio/voice'
import type { PlaySpeed, StampId, ToyId } from '../core/storage'
import { PLAY_SPEED_LABELS, PLAY_SPEED_ORDER, STAMP_DEFS } from '../core/storage'
import { BookIcon, GearParentIcon, SoundModeIcon, UnisonKidsLogo } from '../ui/Icons'
import { SoftBallSvg } from '../ui/SoftBallSvg'
import { SoftRacketSvg } from '../ui/SoftTennisArt'
import './shelf.css'

interface Props {
  unlockedStamps: StampId[]
  soundMode: SoundMode
  playSpeed: PlaySpeed
  onOpenToy: (toy: ToyId) => void
  onOpenStamps: () => void
  onOpenParents: () => void
  onCycleSound: () => void
  onChangeSpeed: (speed: PlaySpeed) => void
}

const SOUND_LABELS: Record<SoundMode, string> = {
  voice_and_sound: 'こえ＋おと',
  sound_only: 'おとだけ',
  silent: 'おとオフ',
}

const TOY_STAMPS: Record<ToyId, StampId[]> = {
  otodama: ['otodama_touch', 'otodama_pump'],
  kago: ['kago_first', 'kago_five', 'kago_ten'],
  manekko: ['manekko_r1', 'manekko_clear'],
  oyako: ['oyako_first', 'oyako_five', 'oyako_ten'],
}

function StampDots({ ids, unlocked }: { ids: StampId[]; unlocked: StampId[] }) {
  return (
    <span className="toy-stamp-dots" aria-hidden="true">
      {ids.map((id) => (
        <span key={id} className={`toy-stamp-dot ${unlocked.includes(id) ? 'is-got' : ''}`} />
      ))}
    </span>
  )
}

/** 1〜6さいのおもちゃ箱の棚（広告ゼロ・外部リンクゼロ・4つのミニジオラマで遊びが0.5秒で伝わる） */
export function Shelf({ unlockedStamps, soundMode, playSpeed, onOpenToy, onOpenStamps, onOpenParents, onCycleSound, onChangeSpeed }: Props) {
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
        <div className="shelf-speed-bar" role="group" aria-label="うごきの はやさ">
          <span className="shelf-speed-label">はやさ</span>
          {PLAY_SPEED_ORDER.map((sp) => (
            <button
              key={sp}
              type="button"
              className={`shelf-speed-btn is-${sp} ${playSpeed === sp ? 'is-on' : ''}`}
              aria-pressed={playSpeed === sp}
              onClick={() => {
                unlockToyAudio()
                onChangeSpeed(sp)
              }}
            >
              {PLAY_SPEED_LABELS[sp]}
            </button>
          ))}
        </div>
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
          <StampDots ids={TOY_STAMPS.otodama} unlocked={unlockedStamps} />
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
          <StampDots ids={TOY_STAMPS.kago} unlocked={unlockedStamps} />
        </button>

        <button type="button" className="toy-card is-sky" onClick={() => onOpenToy('manekko')}>
          <span className="toy-skill">音感・記憶</span>
          <span className="toy-age">3さい〜</span>
          <div className="toy-art diorama-manekko" aria-hidden="true">
            <SoftRacketSvg frameColor="#84C7D0" frameStroke="#3C6B73" accentColor="#FAD860" angle={-22} size={56} />
            <div className="dio-manekko-ball">
              <SoftBallSvg color="sky" mood="pop" size={38} />
            </div>
            <svg width="44" height="36" viewBox="0 0 44 36" className="dio-manekko-pads">
              <rect x="2" y="14" width="11" height="19" rx="3.5" fill="#FFFDF8" stroke="#8C6D4E" strokeWidth="1.8" />
              <rect x="16" y="9" width="11" height="24" rx="3.5" fill="#FAD860" stroke="#8C6D4E" strokeWidth="1.8" />
              <rect x="30" y="4" width="11" height="29" rx="3.5" fill="#F49B92" stroke="#8C6D4E" strokeWidth="1.8" />
              <text x="7.5" y="27" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#4F3A24">ド</text>
              <text x="21.5" y="24" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#4F3A24">ミ</text>
              <text x="35.5" y="21" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#4F3A24">ソ</text>
            </svg>
          </div>
          <strong className="toy-name">おとまね ラリー</strong>
          <span className="toy-desc">おぼえて かえす ドレミあそび</span>
          <StampDots ids={TOY_STAMPS.manekko} unlocked={unlockedStamps} />
        </button>

        <button type="button" className="toy-card is-coral" onClick={() => onOpenToy('oyako')}>
          <span className="toy-skill">空間・協応</span>
          <span className="toy-age">3さい〜</span>
          <div className="toy-art diorama-oyako" aria-hidden="true">
            <svg width="112" height="68" viewBox="0 0 112 68" className="dio-oyako-arc">
              <path d="M26 24 Q50 4 64 52 Q76 32 88 46" fill="none" stroke="#8C6D4E" strokeWidth="2.2" strokeDasharray="3.5 3" opacity="0.65" />
              <ellipse cx="64" cy="54" rx="9" ry="4" fill="none" stroke="#DFA929" strokeWidth="2" opacity="0.85" />
            </svg>
            <div className="dio-racket-top">
              <SoftRacketSvg frameColor="#F49B92" frameStroke="#824A44" accentColor="#FAD860" angle={195} size={50} />
            </div>
            <div className="dio-rally-ball">
              <SoftBallSvg color="coral" mood="happy" size={36} />
            </div>
            <div className="dio-racket-bot">
              <SoftRacketSvg frameColor="#FAD860" frameStroke="#8E6C18" accentColor="#84C7D0" angle={18} size={50} />
            </div>
          </div>
          <strong className="toy-name">ぽんぽん ラリー</strong>
          <span className="toy-desc">トン・パーン！ 1バウンド</span>
          <StampDots ids={TOY_STAMPS.oyako} unlocked={unlockedStamps} />
        </button>
      </section>

      <footer className="shelf-footer">
        <button type="button" className="stamp-shelf-btn" onClick={onOpenStamps}>
          <BookIcon size={24} />
          <span>スタンプ えほん</span>
          <b className="stamp-count">
            {unlockedStamps.length} / {STAMP_DEFS.length}
          </b>
        </button>
      </footer>
    </main>
  )
}
