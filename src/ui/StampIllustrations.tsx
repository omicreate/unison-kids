import type { StampId } from '../core/storage'

function MiniRacketStamp({ frame, stroke }: { frame: string; stroke: string }) {
  return (
    <g>
      <path d="M23 14v12M28 11v18M33 14v12M21 16h14M20 20h16M21 24h14" stroke="#C7A987" strokeWidth="1" />
      <path
        d="M22.5 28.5 Q25.5 34.5 26.2 38.5 M33.5 28.5 Q30.5 34.5 29.8 38.5"
        fill="none"
        stroke={stroke}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M22.5 28.5 Q25.5 34.5 26.2 38.5 M33.5 28.5 Q30.5 34.5 29.8 38.5"
        fill="none"
        stroke={frame}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <ellipse cx="28" cy="19.5" rx="8.8" ry="11.4" fill="rgba(255,253,248,0.35)" stroke={stroke} strokeWidth="4.2" />
      <ellipse cx="28" cy="19.5" rx="8.8" ry="11.4" fill="none" stroke={frame} strokeWidth="2.2" />
      <rect x="25.8" y="38" width="4.4" height="11" rx="1.4" fill="#FFFDF8" stroke={stroke} strokeWidth="1.7" />
      <rect x="25.2" y="47.8" width="5.6" height="2.4" rx="1" fill={stroke} />
    </g>
  )
}

/** 12種それぞれの専用イラスト印鑑（すべて同じ星アイコンから完全卒業） */
export function StampArt({ id, unlocked }: { id: StampId; unlocked: boolean }) {
  const stroke = unlocked ? '#6B4F35' : '#B5A58F'
  const ink = unlocked ? '#2E2A27' : '#A69783'
  const op = unlocked ? 1 : 0.45

  return (
    <svg width="48" height="48" viewBox="0 0 56 56" style={{ opacity: op }} aria-hidden="true">
      {id === 'welcome_ball' && (
        <>
          <circle cx="28" cy="31" r="15" fill="#FFFFFF" stroke={stroke} strokeWidth="2.8" />
          <circle cx="28" cy="19" r="1.8" fill="#D95B52" />
          <path d="M28 16c-2-7-9-9-11-4 4 3 8 3 11 4Z" fill="#8AB99B" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M28 16c2-7 9-9 11-4-4 3-8 3-11 4Z" fill="#A6CEB4" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="23" cy="31" r="2" fill={ink} />
          <circle cx="33" cy="31" r="2" fill={ink} />
          <path d="M24 36c2 2.5 6 2.5 8 0" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      {id === 'otodama_touch' && (
        <>
          <circle cx="24" cy="33" r="13" fill="#F49B92" stroke={stroke} strokeWidth="2.6" />
          <circle cx="24" cy="22.5" r="1.6" fill="#D95B52" />
          <circle cx="20" cy="33" r="1.8" fill={ink} />
          <circle cx="28" cy="33" r="1.8" fill={ink} />
          <path d="M21 38c1.5 2 4.5 2 6 0" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />
          <path d="M38 26V13l10-3v13" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="35.5" cy="26" r="3.5" fill="#FAD860" stroke={stroke} strokeWidth="2" />
          <circle cx="45.5" cy="23" r="3.5" fill="#FAD860" stroke={stroke} strokeWidth="2" />
        </>
      )}
      {id === 'otodama_pump' && (
        <>
          <rect x="14" y="13" width="20" height="6" rx="3" fill="#C7A987" stroke={stroke} strokeWidth="2.2" />
          <line x1="24" y1="19" x2="24" y2="27" stroke="#8F9796" strokeWidth="3.2" />
          <rect x="17" y="27" width="14" height="17" rx="4" fill="#8AB99B" stroke={stroke} strokeWidth="2.4" />
          <rect x="12" y="42" width="24" height="5" rx="2.5" fill="#C7A987" stroke={stroke} strokeWidth="2" />
          <path d="M31 35c5-1 7-4 9-9" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="41" cy="21" r="8" fill="#FAD860" stroke={stroke} strokeWidth="2.4" />
          <circle cx="41" cy="15" r="1.5" fill="#D95B52" />
        </>
      )}
      {id === 'kago_first' && (
        <>
          <rect x="12" y="22" width="32" height="20" rx="4" fill="#DFC39F" stroke={stroke} strokeWidth="2.5" />
          <rect x="10" y="18" width="36" height="6" rx="3" fill="#FFFDF8" stroke={stroke} strokeWidth="2.2" />
          <circle cx="28" cy="31" r="8" fill="#FFFFFF" stroke={stroke} strokeWidth="2.2" />
          <circle cx="28" cy="25" r="1.3" fill="#D95B52" />
          <line x1="18" y1="42" x2="16" y2="48" stroke="#8F9796" strokeWidth="3" strokeLinecap="round" />
          <line x1="38" y1="42" x2="40" y2="48" stroke="#8F9796" strokeWidth="3" strokeLinecap="round" />
          <circle cx="16" cy="49" r="3" fill="#4A443F" />
          <circle cx="40" cy="49" r="3" fill="#4A443F" />
        </>
      )}
      {id === 'kago_five' && (
        <>
          <rect x="6" y="17" width="44" height="22" rx="6" fill="#EADBC8" stroke={stroke} strokeWidth="2.5" />
          {[13, 21, 29, 37, 45].map((x, i) => (
            <circle key={x} cx={x - 1} cy="28" r="3.6" fill={i % 2 === 0 ? '#FFFFFF' : '#FAD860'} stroke={stroke} strokeWidth="1.5" />
          ))}
          <text x="28" y="48" textAnchor="middle" fontSize="11" fontWeight="900" fill={ink}>5こ</text>
        </>
      )}
      {id === 'kago_ten' && (
        <>
          <path d="M18 17l5-6 5 5 5-5 5 6Z" fill="#FAD860" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <rect x="11" y="26" width="34" height="17" rx="4" fill="#DFC39F" stroke={stroke} strokeWidth="2.5" />
          <circle cx="21" cy="25" r="6" fill="#FFFFFF" stroke={stroke} strokeWidth="1.8" />
          <circle cx="35" cy="25" r="6" fill="#FAD860" stroke={stroke} strokeWidth="1.8" />
          <circle cx="28" cy="21" r="6" fill="#F49B92" stroke={stroke} strokeWidth="1.8" />
          <circle cx="17" cy="47" r="3" fill="#4A443F" />
          <circle cx="39" cy="47" r="3" fill="#4A443F" />
        </>
      )}
      {id === 'manekko_r1' && (
        <>
          <rect x="10" y="19" width="8" height="25" rx="3" fill="#F49B92" stroke={stroke} strokeWidth="2" />
          <rect x="24" y="16" width="8" height="28" rx="3" fill="#FAD860" stroke={stroke} strokeWidth="2" />
          <rect x="38" y="21" width="8" height="23" rx="3" fill="#84C7D0" stroke={stroke} strokeWidth="2" />
          <line x1="12" y1="44" x2="44" y2="12" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="44" cy="12" r="4.5" fill="#FFFDF8" stroke={stroke} strokeWidth="2" />
        </>
      )}
      {id === 'manekko_clear' && (
        <>
          <path d="M9 39c6-18 32-18 38 0" fill="none" stroke="#F49B92" strokeWidth="4" strokeLinecap="round" />
          <path d="M14 40c5-12 23-12 28 0" fill="none" stroke="#FAD860" strokeWidth="4" strokeLinecap="round" />
          <path d="M19 41c4-6 14-6 18 0" fill="none" stroke="#84C7D0" strokeWidth="4" strokeLinecap="round" />
          <line x1="28" y1="29" x2="28" y2="45" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="28" cy="15" r="5" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
        </>
      )}
      {id === 'oyako_first' && (
        <>
          <g transform="rotate(-32 28 28)">
            <MiniRacketStamp frame="#E7A295" stroke={stroke} />
          </g>
          <circle cx="41" cy="36" r="5.5" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <circle cx="41" cy="32.4" r="1.1" fill="#D95B52" />
        </>
      )}
      {id === 'oyako_five' && (
        <>
          <g transform="translate(-4 1) rotate(-28 28 28)">
            <MiniRacketStamp frame="#E7A295" stroke={stroke} />
          </g>
          <g transform="translate(4 1) rotate(28 28 28)">
            <MiniRacketStamp frame="#FAD860" stroke={stroke} />
          </g>
        </>
      )}
      {id === 'oyako_ten' && (
        <>
          <path d="M28 11c4-4 10-4 13 0s2 9-3 14L28 35 18 25c-5-5-6-10-3-14s9-4 13 0Z" fill="#F49B92" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          <text x="28" y="48" textAnchor="middle" fontSize="11" fontWeight="900" fill={ink}>10かい</text>
        </>
      )}
      {id === 'bedtime_sleep' && (
        <>
          <path d="M36 10a10 10 0 1 0 10 12 8 8 0 1 1-10-12Z" fill="#FAD860" stroke={stroke} strokeWidth="2" />
          <circle cx="23" cy="27" r="9.5" fill="#FFFFFF" stroke={stroke} strokeWidth="2.2" />
          <path d="M18.5 27c1.2 1.6 2.8 1.6 4 0M24.5 27c1.2 1.6 2.8 1.6 4 0" fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
          <rect x="10" y="30" width="32" height="16" rx="7" fill="#8AB99B" stroke={stroke} strokeWidth="2.4" />
          <path d="M16 36h20" stroke="#FFFDF8" strokeWidth="2" strokeDasharray="3 3" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}
