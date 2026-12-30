import { useEffect, useState } from 'react'
import { playLullaby, unlockToyAudio } from '../audio/toyAudio'
import { playVoice } from '../audio/voice'
import { MoonIcon, StarIcon } from '../ui/Icons'
import { SoftBallSvg } from '../ui/SoftBallSvg'
import './bedtime.css'

interface Props {
  onTucked: () => void
  onExtendFiveMin: () => void
}

/** 泣かずに終われる「おやすみタイマー（ボールにおふとんをかけて おしまい）」 */
export function BedtimeOverlay({ onTucked, onExtendFiveMin }: Props) {
  const [tucked, setTucked] = useState(false)

  useEffect(() => {
    playVoice('bedtimeYawn')
  }, [])

  const tuck = () => {
    if (tucked) return
    unlockToyAudio()
    setTucked(true)
    playLullaby()
    playVoice('bedtimeGoodnight')
    onTucked()
  }

  return (
    <div className="bedtime-overlay" role="dialog" aria-modal="true" aria-label="おやすみの じかん">
      <div className="night-stars" aria-hidden="true">
        <span className="ns ns1"><StarIcon size={20} fill="#FFF4DA" stroke="none" /></span>
        <span className="ns ns2"><StarIcon size={16} fill="#FFF4DA" stroke="none" /></span>
        <span className="ns ns3"><StarIcon size={24} fill="#FAD860" stroke="none" /></span>
        <MoonIcon size={40} />
      </div>

      <h2 className="bedtime-title">
        {tucked ? (
          <>おやすみなさい。<br />また あしたね！</>
        ) : (
          <>ふわぁ〜、<br />ねむたく なってきたよ</>
        )}
      </h2>
      <p className="bedtime-sub">
        {tucked ? 'じょうずに おふとんを かけられたね' : 'おふとんを ぽんっと タップして かけてあげよう'}
      </p>

      <div className={`bed-stage ${tucked ? 'is-tucked' : ''}`}>
        <div className="bed-pillow" aria-hidden="true" />
        <div className="bed-balls">
          <SoftBallSvg color="coral" mood={tucked ? 'sleep' : 'yawn'} size={76} />
          <SoftBallSvg color="yellow" mood={tucked ? 'sleep' : 'yawn'} size={86} />
          <SoftBallSvg color="sky" mood={tucked ? 'sleep' : 'yawn'} size={76} />
        </div>
        <button type="button" className="bed-blanket" onClick={tuck} aria-label="おふとんを かける">
          <span className="blanket-pattern" aria-hidden="true" />
          <span className="blanket-text">{tucked ? 'すやすや…' : 'おふとんを かける'}</span>
        </button>
      </div>

      <div className="bedtime-actions">
        <button type="button" className="bed-extend-btn" onClick={onExtendFiveMin}>
          おうちのかた：あと5ふん あそぶ
        </button>
      </div>
    </div>
  )
}
