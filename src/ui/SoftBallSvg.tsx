import { BALL_PALETTES } from '../core/balls'
import type { BallColor, BallMood } from '../core/balls'

interface Props {
  color?: BallColor
  mood?: BallMood
  size?: number
  /** 0 = ぱんぱん（標準） 〜 1 = ぺこぺこ（空気すくなめ） */
  deflated?: number
  showValve?: boolean
  className?: string
  ariaLabel?: string
}

/**
 * 表情ゆたかな 中空ソフトテニス ゴムボール（北欧絵本ベクター）。
 * 競技規則 第15条どおり「縫い目も穴もない、つるっとした中空ゴム球」。
 * 経験者がニヤッとする「空気穴（赤ポチ／へそ）」を小さく添える。
 */
export function SoftBallSvg({
  color = 'white',
  mood = 'happy',
  size = 64,
  deflated = 0,
  showValve = true,
  className,
  ariaLabel,
}: Props) {
  const p = BALL_PALETTES[color]
  const d = Math.max(0, Math.min(1, deflated))
  const sx = 1 + d * 0.14
  const sy = 1 - d * 0.18
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={className}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    >
      {/* 接地影 */}
      <ellipse cx="40" cy="72" rx={22 + d * 5} ry="5" fill="rgba(76,58,38,0.22)" />
      <g transform={`translate(40 41) scale(${sx} ${sy}) translate(-40 -41)`}>
        {/* 本体（つるっとした中空ゴム球） */}
        <circle cx="40" cy="39" r="30" fill={p.fill} stroke={p.stroke} strokeWidth="3.2" />
        {/* ぺこぺこのくぼみ */}
        {d > 0.25 && (
          <path
            d={`M25 14 Q40 ${16 + d * 12} 55 14`}
            fill={p.shade}
            opacity={0.55 * d}
          />
        )}
        {/* 下側の立体かげ */}
        <path d="M13 44a30 30 0 0 0 54 0 31 24 0 0 1-54 0Z" fill={p.shade} opacity="0.65" />
        {/* ゴム特有のやわらかいツヤ（ハイライト＋副ハイライト） */}
        <ellipse cx="28" cy="22" rx="9" ry="5.5" transform="rotate(-24 28 22)" fill="#FFFFFF" opacity="0.72" />
        <circle cx="21" cy="29" r="2.3" fill="#FFFFFF" opacity="0.62" />
        {/* 軟式ボールの「赤ポチ（へそ・空気穴）」 */}
        {showValve && (
          <g>
            <circle cx="40" cy="14" r="3.4" fill="#F9F4EA" stroke={p.stroke} strokeWidth="1" opacity="0.9" />
            <circle cx="40" cy="14" r="1.9" fill="#D95B52" />
          </g>
        )}
        {/* ほっぺ */}
        <ellipse cx="26" cy="43" rx="5.5" ry="3.4" fill="#F29489" opacity={mood === 'sleep' ? 0.36 : 0.6} />
        <ellipse cx="54" cy="43" rx="5.5" ry="3.4" fill="#F29489" opacity={mood === 'sleep' ? 0.36 : 0.6} />

        {/* 目と口 */}
        {mood === 'sleep' && (
          <>
            <path d="M27 36c2 3 6 3 8 0" fill="none" stroke="#2E2A27" strokeWidth="3" strokeLinecap="round" />
            <path d="M45 36c2 3 6 3 8 0" fill="none" stroke="#2E2A27" strokeWidth="3" strokeLinecap="round" />
            <path d="M36 46c2 1.8 6 1.8 8 0" fill="none" stroke="#2E2A27" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}
        {mood === 'yawn' && (
          <>
            <path d="M27 36c2 2.5 6 2.5 8 0" fill="none" stroke="#2E2A27" strokeWidth="3" strokeLinecap="round" />
            <path d="M45 36c2 2.5 6 2.5 8 0" fill="none" stroke="#2E2A27" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="40" cy="49" rx="5.5" ry="7" fill="#D97B72" stroke="#2E2A27" strokeWidth="2.2" />
          </>
        )}
        {mood === 'pop' && (
          <>
            <circle cx="31" cy="35" r="3.8" fill="#2E2A27" />
            <circle cx="49" cy="35" r="3.8" fill="#2E2A27" />
            <circle cx="32.2" cy="33.7" r="1.3" fill="#FFFFFF" />
            <circle cx="50.2" cy="33.7" r="1.3" fill="#FFFFFF" />
            <circle cx="40" cy="48" r="5" fill="#D97B72" stroke="#2E2A27" strokeWidth="2.2" />
          </>
        )}
        {mood === 'proud' && (
          <>
            <path d="M27 36c2-4 6-4 8 0" fill="none" stroke="#2E2A27" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M45 36c2-4 6-4 8 0" fill="none" stroke="#2E2A27" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M33 44c2.5 6.5 11.5 6.5 14 0Z" fill="#D97B72" stroke="#2E2A27" strokeWidth="2.2" strokeLinejoin="round" />
          </>
        )}
        {mood === 'happy' && (
          <>
            {d > 0.35 ? (
              <>
                <path d="M28 34c2 2 4 2 6 0" fill="none" stroke="#2E2A27" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M46 34c2 2 4 2 6 0" fill="none" stroke="#2E2A27" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M35 47c2.5-2.5 7.5-2.5 10 0" fill="none" stroke="#2E2A27" strokeWidth="2.6" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="31" cy="36" r="3.5" fill="#2E2A27" />
                <circle cx="49" cy="36" r="3.5" fill="#2E2A27" />
                <circle cx="32.1" cy="34.8" r="1.2" fill="#FFFFFF" />
                <circle cx="50.1" cy="34.8" r="1.2" fill="#FFFFFF" />
                <path d="M34 45c2.5 4.2 9.5 4.2 12 0" fill="none" stroke="#2E2A27" strokeWidth="2.8" strokeLinecap="round" />
              </>
            )}
          </>
        )}
      </g>
    </svg>
  )
}
