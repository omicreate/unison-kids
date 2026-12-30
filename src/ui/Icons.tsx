import type { SoundMode } from '../audio/toyAudio'

export function BackArrowIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M15 5 8 12l7 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function SoundModeIcon({ mode, size = 22 }: { mode: SoundMode; size?: number }) {
  if (mode === 'silent') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4V9Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="m17 9 4 6m0-6-4 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    )
  }
  if (mode === 'sound_only') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M9 18V6l10-2v12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="6.5" cy="18" r="2.5" fill="currentColor" />
        <circle cx="16.5" cy="16" r="2.5" fill="currentColor" />
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4V9Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7M19.2 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

export function BookIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H12v16H6.5A2.5 2.5 0 0 0 4 22V6.5Z" fill="#FAD860" fillOpacity="0.45" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M20 6.5A2.5 2.5 0 0 0 17.5 4H12v16h5.5A2.5 2.5 0 0 1 20 22V6.5Z" fill="#FFFDF8" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
    </svg>
  )
}

export function GearParentIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="3" stroke="currentColor" strokeWidth="2.2" />
      <path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="15" r="1.5" fill="currentColor" />
    </svg>
  )
}

export function StarIcon({ size = 28, fill = '#FAD860', stroke = '#8C6D4E' }: { size?: number; fill?: string; stroke?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="M16 3.5 19.6 11l8.2 1-6 5.7 1.6 8.2L16 21.8l-7.4 4.1 1.6-8.2-6-5.7 8.2-1Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function BasketSvg({ color = '#FFFFFF', label, highlight = false }: { color?: string; label: string; highlight?: boolean }) {
  return (
    <svg width="108" height="82" viewBox="0 0 116 88" aria-hidden="true">
      {highlight && <ellipse cx="58" cy="46" rx="56" ry="38" fill="#FAD860" opacity="0.28" />}
      <ellipse cx="58" cy="80" rx="42" ry="6" fill="rgba(140,109,78,0.18)" />
      {/* かごの底と側面 */}
      <path d="M16 30h84l-9 44a6 6 0 0 1-6 5H31a6 6 0 0 1-6-5Z" fill="#DFC39F" stroke="#8C6D4E" strokeWidth="3" strokeLinejoin="round" />
      {/* 編み目 */}
      <path d="M21 44h74M24 58h68M38 30l3 49M58 30v49M78 30l-3 49" stroke="#C09A70" strokeWidth="2" strokeLinecap="round" />
      {/* フチ */}
      <rect x="12" y="23" width="92" height="10" rx="5" fill="#EADBC8" stroke="#8C6D4E" strokeWidth="3" />
      {/* いろマーク */}
      <circle cx="58" cy="54" r="14" fill={color} stroke="#8C6D4E" strokeWidth="2.5" />
      <text x="58" y="59" textAnchor="middle" fontSize="10" fontWeight="900" fill="#2E2A27">
        {label}
      </text>
    </svg>
  )
}

export function MoonIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M18.5 14.5A7.5 7.5 0 0 1 9.5 5.5a7.5 7.5 0 1 0 9 9Z"
        fill="#FAD860"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function PumpSvg({ pressed }: { pressed: boolean }) {
  const handleY = pressed ? 22 : 8
  return (
    <svg width="74" height="78" viewBox="0 0 80 84" aria-hidden="true">
      <ellipse cx="40" cy="76" rx="28" ry="6" fill="rgba(140,109,78,0.2)" />
      {/* ピストン棒 */}
      <rect x="36" y={handleY + 8} width="8" height={50 - handleY} rx="3" fill="#B6C0C2" stroke="#6B7477" strokeWidth="2.5" />
      {/* 木のハンドル */}
      <rect x="18" y={handleY} width="44" height="12" rx="6" fill="#C7A987" stroke="#6E5236" strokeWidth="2.8" />
      {/* 本体 */}
      <rect x="24" y="42" width="32" height="30" rx="8" fill="#8AB99B" stroke="#4F795F" strokeWidth="3" />
      <rect x="16" y="68" width="48" height="8" rx="4" fill="#C7A987" stroke="#6E5236" strokeWidth="2.5" />
      <circle cx="40" cy="57" r="4.5" fill="#FFFDF8" />
    </svg>
  )
}

export function UnisonKidsLogo() {
  return (
    <span className="uk-logo" aria-label="UNISON KIDS">
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
        <rect x="2" y="2" width="36" height="36" rx="12" fill="#2E2A27" />
        <path
          d="M11 13v9a5 5 0 0 0 10 0v-9M19 27V18a5 5 0 0 1 10 0v9"
          fill="none"
          stroke="#FAF6EE"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
      <span className="uk-logo-text">
        <b>UNISON</b>
        <span className="uk-logo-kids">KIDS</span>
      </span>
    </span>
  )
}
