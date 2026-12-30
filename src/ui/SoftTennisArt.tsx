import { useId } from 'react'
import { BALL_PALETTES } from '../core/balls'
import type { BallColor } from '../core/balls'

/** 本物の比率（頭31×24cm・オープンVスロート・一直線白グリップ）のソフトテニスラケット */
export function SoftRacketSvg({
  frameColor = '#E7A295',
  frameStroke = '#7E4D45',
  accentColor = '#F4D87A',
  angle = 0,
  gutFlex = 0,
  size = 112,
  label,
}: {
  frameColor?: string
  frameStroke?: string
  accentColor?: string
  angle?: number
  gutFlex?: number
  size?: number
  label?: string
}) {
  const clipId = useId()
  const flex = Math.max(-1, Math.min(1, gutFlex)) * 3.8
  const h = Math.round(size * (96 / 156))
  return (
    <svg width={size} height={h} viewBox="0 0 156 96" style={{ overflow: 'visible' }} aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <ellipse cx="45" cy="48" rx="27.2" ry="19.8" />
        </clipPath>
      </defs>

      {/* ワールド座標の接地影（回転角度にかかわらず常に +7px 下側） */}
      <g transform={`translate(0 7) rotate(${angle} 78 48)`} opacity="0.18">
        <ellipse cx="45" cy="48" rx="33.5" ry="25.5" fill="#2E2A27" />
        <path
          d="M 69.5 34.5 Q 90 43.2 111 45 M 69.5 61.5 Q 90 52.8 111 51"
          fill="none"
          stroke="#2E2A27"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <rect x="109" y="43" width="41" height="10" rx="3" fill="#2E2A27" />
      </g>

      {/* 一直線中心軸（y=48）で対称に組んだラケット本体 */}
      <g transform={`rotate(${angle} 78 48)`}>
        {/* Pass 1: 外周アウトライン（オープンVスロート＆オーバル頭） */}
        <path
          d="M 69.5 34.5 Q 90 43.2 111 45"
          fill="none"
          stroke={frameStroke}
          strokeWidth="8.6"
          strokeLinecap="round"
        />
        <path
          d="M 69.5 61.5 Q 90 52.8 111 51"
          fill="none"
          stroke={frameStroke}
          strokeWidth="8.6"
          strokeLinecap="round"
        />
        <ellipse cx="45" cy="48" rx="30.5" ry="22.7" fill="none" stroke={frameStroke} strokeWidth="9.6" />

        {/* Pass 2: クリップ済みガット面（しなり対応） */}
        <g clipPath={`url(#${clipId})`}>
          <ellipse cx="45" cy="48" rx="27.5" ry="20" fill="rgba(255,253,248,0.14)" />
          <g stroke="rgba(255,253,248,0.92)" strokeWidth="1.35" strokeLinecap="round">
            {[24, 31, 38, 45, 52, 59, 66].map((x) => (
              <path key={`v${x}`} d={`M${x} 26 Q${x + flex * 0.55} 48 ${x} 70`} fill="none" />
            ))}
            {[34, 41, 48, 55, 62].map((y) => (
              <path key={`h${y}`} d={`M16 ${y} Q45 ${y + flex} 74 ${y}`} fill="none" />
            ))}
          </g>
        </g>

        {/* Pass 3: フレーム色塗り（スロート中央は透過オープンV） */}
        <path
          d="M 69.5 34.5 Q 90 43.2 111 45"
          fill="none"
          stroke={frameColor}
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        <path
          d="M 69.5 61.5 Q 90 52.8 111 51"
          fill="none"
          stroke={frameColor}
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        <ellipse cx="45" cy="48" rx="30.5" ry="22.7" fill="none" stroke={frameColor} strokeWidth="5.2" />
        <ellipse cx="45" cy="48" rx="27.4" ry="19.6" fill="none" stroke={frameStroke} strokeWidth="1.7" />
        <path
          d="M 23.5 32 A 30.5 22.7 0 0 0 23.5 64"
          fill="none"
          stroke={accentColor}
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Pass 4: 一直線カラーリング・白スパイラルグリップ・グリップエンド */}
        <rect x="107.5" y="43.2" width="5.5" height="9.6" rx="1.6" fill={frameStroke} />
        <line x1="110.5" y1="43.8" x2="110.5" y2="52.2" stroke={accentColor} strokeWidth="1.6" />
        <rect x="112" y="43.1" width="33" height="9.8" rx="2.6" fill="#FFFDF8" stroke="#7E6142" strokeWidth="2" />
        <rect x="113" y="49.5" width="31" height="2.4" rx="1" fill="rgba(140,109,78,0.16)" />
        <path
          d="M118 43.6l-2.4 8.8M125 43.6l-2.4 8.8M132 43.6l-2.4 8.8M139 43.6l-2.4 8.8"
          stroke="#D5C8B4"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M143.5 42 L148 41.2 Q150 41.2 150 43.2 L150 52.8 Q150 54.8 148 54.8 L143.5 54 Z"
          fill={frameStroke}
        />

        {label && (
          <text x="45" y="52" textAnchor="middle" fontSize="10" fontWeight="900" fill="#2E2A27" opacity="0.88">
            {label}
          </text>
        )}
      </g>
    </svg>
  )
}

/** 4輪キャスター付き ボールカゴ（中に本物の軟式ボールが溜まっていく！） */
export function RollingBasketSvg({
  color,
  label,
  balls = [],
  highlight = false,
  jiggle = false,
}: {
  color: BallColor
  label: string
  balls?: BallColor[]
  highlight?: boolean
  jiggle?: boolean
}) {
  const accent = BALL_PALETTES[color]
  const visible = balls.slice(0, 10)
  return (
    <svg
      width="112"
      height="104"
      viewBox="0 0 116 108"
      className={jiggle ? 'rb-jiggle' : undefined}
      style={{ overflow: 'visible' }}
      aria-hidden="true"
    >
      {highlight && <ellipse cx="58" cy="48" rx="58" ry="42" fill="#FAD860" opacity="0.34" />}
      {/* 床の影 */}
      <ellipse cx="58" cy="99" rx="38" ry="6" fill="rgba(46,42,39,0.2)" />
      {/* 折りたたみ脚フレーム */}
      <g stroke="#8F9796" strokeWidth="4" strokeLinecap="round">
        <line x1="28" y1="62" x2="24" y2="92" />
        <line x1="88" y1="62" x2="92" y2="92" />
        <line x1="27" y1="78" x2="89" y2="78" strokeWidth="3.2" />
      </g>
      {/* 4輪キャスター */}
      <circle cx="24" cy="95" r="5.5" fill="#4A443F" />
      <circle cx="24" cy="95" r="2.1" fill="#EAE2D3" />
      <circle cx="92" cy="95" r="5.5" fill="#4A443F" />
      <circle cx="92" cy="95" r="2.1" fill="#EAE2D3" />

      {/* カゴの奥の布 */}
      <rect x="16" y="26" width="84" height="42" rx="6" fill="#C9AE8C" stroke="#7E6142" strokeWidth="2.8" />

      {/* カゴの中に本当に溜まる 軟式ゴムボールたち */}
      <g>
        {visible.map((bc, idx) => {
          const col = idx % 4
          const row = Math.floor(idx / 4)
          const cx = 31 + col * 18 + (row % 2) * 5
          const cy = 54 - row * 12
          const bp = BALL_PALETTES[bc]
          return (
            <g key={`${bc}-${idx}`}>
              <circle cx={cx} cy={cy} r="9.5" fill={bp.fill} stroke={bp.stroke} strokeWidth="2" />
              <circle cx={cx - 3} cy={cy - 3} r="2.6" fill="#FFFFFF" opacity="0.72" />
              <circle cx={cx} cy={cy - 6.5} r="1.2" fill="#D95B52" />
            </g>
          )
        })}
      </g>

      {/* 手前の半透明メッシュ網カゴ */}
      <rect
        x="16"
        y="32"
        width="84"
        height="36"
        rx="6"
        fill={accent.fill}
        fillOpacity="0.22"
        stroke="#7E6142"
        strokeWidth="3"
      />
      <path d="M22 44h72M22 56h72M34 32v36M50 32v36M66 32v36M82 32v36" stroke="#8C6D4E" strokeWidth="1.5" strokeOpacity="0.45" />
      {/* 上のパイプ縁 */}
      <rect x="13" y="23" width="90" height="9" rx="4.5" fill="#FFFDF8" stroke="#7E6142" strokeWidth="2.8" />
      {/* 色ラベルワッペン */}
      <rect x="33" y="42" width="50" height="20" rx="10" fill={accent.fill} stroke="#7E6142" strokeWidth="2.2" />
      <text x="58" y="56" textAnchor="middle" fontSize="11" fontWeight="900" fill="#2E2A27">
        {label}
      </text>
    </svg>
  )
}

/** 支柱・白帯・クロス網つきの 揺れるソフトテニスネット */
export function SpringNetSvg({ wave = 0 }: { wave?: number }) {
  const dy = Math.max(-1, Math.min(1, wave)) * 9
  return (
    <svg width="100%" height="38" viewBox="0 0 340 38" preserveAspectRatio="none" aria-hidden="true">
      {/* ネット本体メッシュ */}
      <path
        d={`M16 11 Q170 ${11 + dy} 324 11 L324 31 Q170 ${31 + dy * 0.6} 16 31 Z`}
        fill="rgba(46,42,39,0.22)"
      />
      <g stroke="rgba(255,253,248,0.52)" strokeWidth="1.1">
        {Array.from({ length: 18 }).map((_, i) => {
          const x = 26 + i * 17
          return <line key={x} x1={x} y1={11 + dy * 0.4} x2={x} y2={31 + dy * 0.2} />
        })}
        <path d={`M16 18 Q170 ${18 + dy * 0.8} 324 18`} fill="none" />
        <path d={`M16 25 Q170 ${25 + dy * 0.6} 324 25`} fill="none" />
      </g>
      {/* 白帯（トップテープ） */}
      <path
        d={`M14 9 Q170 ${9 + dy} 326 9`}
        fill="none"
        stroke="#FFFDF8"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d={`M14 9 Q170 ${9 + dy} 326 9`}
        fill="none"
        stroke="#C7A987"
        strokeWidth="1.2"
        strokeOpacity="0.6"
      />
      {/* 左右の木製支柱 */}
      <rect x="4" y="3" width="12" height="32" rx="4" fill="#629375" stroke="#3F614D" strokeWidth="2.2" />
      <rect x="324" y="3" width="12" height="32" rx="4" fill="#629375" stroke="#3F614D" strokeWidth="2.2" />
      <circle cx="10" cy="4" r="3.5" fill="#EADBC8" stroke="#3F614D" strokeWidth="1.5" />
      <circle cx="330" cy="4" r="3.5" fill="#EADBC8" stroke="#3F614D" strokeWidth="1.5" />
    </svg>
  )
}
