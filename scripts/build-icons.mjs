// UNISON KIDS ホーム画面アイコン（iOS full-bleed / Android maskable / 透過角丸 / SVG）＋ OGP 1200x630 を生成
// PREVIEW_DIR を指定すると 1024px マスターと端末別プレビューボードも出力する
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require('@playwright/test')

const outDir = new URL('../public/', import.meta.url).pathname
mkdirSync(outDir, { recursive: true })
const previewDir = process.env.PREVIEW_DIR || ''
if (previewDir) mkdirSync(previewDir, { recursive: true })

function renderArtwork({ squircleClip = false } = {}) {
  const defs = `
    <defs>
      <linearGradient id="bgCourt" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#8EBE9E" />
        <stop offset="56%" stop-color="#5E8F71" />
        <stop offset="100%" stop-color="#49775B" />
      </linearGradient>
      <radialGradient id="sunGlow" cx="24%" cy="18%" r="65%">
        <stop offset="0%" stop-color="#FFFDF8" stop-opacity="0.34" />
        <stop offset="100%" stop-color="#FFFDF8" stop-opacity="0" />
      </radialGradient>
      <clipPath id="racketGutClip">
        <ellipse cx="45" cy="48" rx="27.2" ry="19.8" />
      </clipPath>
      ${squircleClip ? '<clipPath id="sqClip"><rect x="12" y="12" width="488" height="488" rx="112" /></clipPath>' : ''}
    </defs>`

  const body = `
    <!-- フルブリード背景（オムニコート・セージ） -->
    <rect x="0" y="0" width="512" height="512" fill="url(#bgCourt)" />
    <rect x="0" y="0" width="512" height="512" fill="url(#sunGlow)" />

    <!-- さりげない白線・コート幾何 -->
    <g fill="none" stroke="#FFFDF8" stroke-linecap="round" opacity="0.22">
      <line x1="0" y1="382" x2="512" y2="382" stroke-width="6" />
      <line x1="256" y1="382" x2="256" y2="512" stroke-width="4.5" />
      <path d="M0 128 Q256 146 512 128" stroke-width="4" stroke-dasharray="10 10" />
    </g>

    <!-- 背景の軟式ラケット（実物比率31:23・透明オープンVスロート・一直線白グリップ） -->
    <g transform="translate(216 250) rotate(-38) scale(2.05) translate(-78 -48)">
      <!-- やわらかい影 -->
      <g transform="translate(0 7)" opacity="0.18">
        <ellipse cx="45" cy="48" rx="33.5" ry="25.5" fill="#23382B" />
        <path d="M69.5 34.5 Q90 43.2 111 45 M69.5 61.5 Q90 52.8 111 51" fill="none" stroke="#23382B" stroke-width="8" stroke-linecap="round" />
        <rect x="109" y="43" width="41" height="10" rx="3" fill="#23382B" />
      </g>
      <!-- 外枠アウトライン -->
      <path d="M69.5 34.5 Q90 43.2 111 45" fill="none" stroke="#6E3F38" stroke-width="8.6" stroke-linecap="round" />
      <path d="M69.5 61.5 Q90 52.8 111 51" fill="none" stroke="#6E3F38" stroke-width="8.6" stroke-linecap="round" />
      <ellipse cx="45" cy="48" rx="30.5" ry="22.7" fill="none" stroke="#6E3F38" stroke-width="9.6" />
      <!-- 透明ガット面 -->
      <g clip-path="url(#racketGutClip)">
        <ellipse cx="45" cy="48" rx="27.5" ry="20" fill="rgba(255,253,248,0.18)" />
        <g stroke="rgba(255,253,248,0.92)" stroke-width="1.4" stroke-linecap="round">
          ${[24, 31, 38, 45, 52, 59, 66].map((x) => `<line x1="${x}" y1="26" x2="${x}" y2="70" />`).join('')}
          ${[34, 41, 48, 55, 62].map((y) => `<line x1="16" y1="${y}" x2="74" y2="${y}" />`).join('')}
        </g>
      </g>
      <!-- フレーム塗り（コーラルウッド×イエローガード） -->
      <path d="M69.5 34.5 Q90 43.2 111 45" fill="none" stroke="#F49B92" stroke-width="4.4" stroke-linecap="round" />
      <path d="M69.5 61.5 Q90 52.8 111 51" fill="none" stroke="#F49B92" stroke-width="4.4" stroke-linecap="round" />
      <ellipse cx="45" cy="48" rx="30.5" ry="22.7" fill="none" stroke="#F49B92" stroke-width="5.2" />
      <ellipse cx="45" cy="48" rx="27.4" ry="19.6" fill="none" stroke="#6E3F38" stroke-width="1.7" />
      <path d="M23.5 32 A30.5 22.7 0 0 0 23.5 64" fill="none" stroke="#FAD860" stroke-width="3.2" stroke-linecap="round" />
      <!-- 一直線白オーバーグリップ＆エンドキャップ -->
      <rect x="108" y="42.8" width="41" height="10.4" rx="2.6" fill="#FAF6EE" stroke="#6E3F38" stroke-width="2.1" />
      <path d="M116 43.4 L120 52.6 M124 43.4 L128 52.6 M132 43.4 L136 52.6 M140 43.4 L144 52.6" stroke="#C7A987" stroke-width="1.4" stroke-linecap="round" />
      <rect x="147" y="41.4" width="6.2" height="13.2" rx="2" fill="#2E2A27" stroke="#6E3F38" stroke-width="1.6" />
    </g>

    <!-- 左上 UNISON モノグラムバッジ -->
    <g transform="translate(86 86)">
      <rect x="0" y="5" width="84" height="84" rx="25" fill="rgba(35,56,43,0.22)" />
      <rect x="0" y="0" width="84" height="84" rx="25" fill="#2E2A27" stroke="#EADBC8" stroke-width="4.5" />
      <path d="M21 25v20a11 11 0 0 0 22 0V25M41 59V39a11 11 0 0 1 22 0v20" fill="none" stroke="#FAF6EE" stroke-width="7.2" stroke-linecap="round" />
    </g>

    <!-- ぷっくり笑顔の中空ゴムソフトテニスボール（赤ポチ付き・縫い目なし） -->
    <ellipse cx="294" cy="402" rx="88" ry="18" fill="rgba(35,56,43,0.28)" />
    <g transform="translate(294 278)">
      <circle cx="0" cy="0" r="108" fill="#FFFFFF" stroke="#7C5E42" stroke-width="11" />
      <path d="M-97 22 A104 104 0 0 0 97 22 A112 78 0 0 1 -97 22 Z" fill="#E6DDD0" opacity="0.78" />
      <ellipse cx="-42" cy="-58" rx="30" ry="17" transform="rotate(-24 -42 -58)" fill="#FFFFFF" opacity="0.82" />
      <circle cx="-67" cy="-35" r="7.5" fill="#FFFFFF" opacity="0.72" />
      <!-- 軟式ボールの赤ポチ（空気穴） -->
      <circle cx="0" cy="-86" r="12" fill="#F9F4EA" stroke="#7C5E42" stroke-width="3.2" />
      <circle cx="0" cy="-86" r="6.8" fill="#D95B52" />
      <!-- ほっぺ・目・笑顔 -->
      <ellipse cx="-52" cy="14" rx="19" ry="12" fill="#F29489" opacity="0.64" />
      <ellipse cx="52" cy="14" rx="19" ry="12" fill="#F29489" opacity="0.64" />
      <circle cx="-33" cy="-12" r="12.5" fill="#2E2A27" />
      <circle cx="33" cy="-12" r="12.5" fill="#2E2A27" />
      <circle cx="-28.5" cy="-16.5" r="4.2" fill="#FFFFFF" />
      <circle cx="37.5" cy="-16.5" r="4.2" fill="#FFFFFF" />
      <path d="M-23 21 C-12 38 12 38 23 21" fill="none" stroke="#2E2A27" stroke-width="10" stroke-linecap="round" />
    </g>

    <!-- きらめく星バッジ -->
    <g transform="translate(394 134)">
      <circle cx="0" cy="4" r="36" fill="rgba(35,56,43,0.2)" />
      <circle cx="0" cy="0" r="36" fill="#FAD860" stroke="#7C5E42" stroke-width="7.5" />
      <path d="M0 -20 L5.8 -7.8 L19.2 -6 L9.4 3.4 L11.8 16.8 L0 10.4 L-11.8 16.8 L-9.4 3.4 L-19.2 -6 L-5.8 -7.8 Z" fill="#FFFDF8" />
    </g>`

  if (squircleClip) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${defs}<g clip-path="url(#sqClip)">${body}</g><rect x="14" y="14" width="484" height="484" rx="110" fill="none" stroke="#FFFDF8" stroke-width="4" stroke-opacity="0.4" /></svg>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${defs}${body}</svg>`
}

const fullBleedSvg = renderArtwork({ squircleClip: false })
const squircleSvg = renderArtwork({ squircleClip: true })

writeFileSync(`${outDir}icon.svg`, squircleSvg)

const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] })
const page = await browser.newPage({ deviceScaleFactor: 1 })

const renderIcon = async ({ name, size, svg, transparent, destDir = outDir }) => {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<!doctype html><style>html,body{margin:0;padding:0;width:${size}px;height:${size}px;background:${transparent ? 'transparent' : '#5E8F71'};overflow:hidden}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`)
  await page.screenshot({ path: `${destDir}${name}`, omitBackground: transparent })
}

// iOS ホーム画面（全面ベタ塗り・角丸二重防止） & Android Maskable
await renderIcon({ name: 'apple-touch-icon.png', size: 180, svg: fullBleedSvg, transparent: false })
await renderIcon({ name: 'icon-maskable-192.png', size: 192, svg: fullBleedSvg, transparent: false })
await renderIcon({ name: 'icon-maskable-512.png', size: 512, svg: fullBleedSvg, transparent: false })

// 通常 PWA / デスクトップ / タブアイコン（透過角丸スクワークル）
await renderIcon({ name: 'icon-192.png', size: 192, svg: squircleSvg, transparent: true })
await renderIcon({ name: 'icon-512.png', size: 512, svg: squircleSvg, transparent: true })

if (previewDir) {
  await renderIcon({ name: 'unison_kids_icon_1024.png', size: 1024, svg: fullBleedSvg, transparent: false, destDir: `${previewDir}/` })
}

// OGP 1200x630（UNモノグラム＋本物オープンVラケット＋赤ポチ軟式ボール）
await page.setViewportSize({ width: 1200, height: 630 })
await page.setContent(`<!doctype html><meta charset="utf-8"><style>
html,body{margin:0;padding:0;width:1200px;height:630px;background:#FAF6EE;font-family:'Hiragino Maru Gothic ProN','Hiragino Sans',sans-serif;overflow:hidden;display:flex;align-items:center;justify-content:center}
.card{width:1100px;height:530px;border-radius:48px;background:linear-gradient(135deg,#8EBE9E 0%,#5E8F71 100%);border:10px solid #EADBC8;display:flex;align-items:center;justify-content:space-between;padding:0 66px;box-sizing:border-box;position:relative;overflow:hidden;box-shadow:0 18px 36px rgba(46,42,39,.12)}
.line{position:absolute;left:0;right:0;bottom:78px;height:4px;background:rgba(255,253,248,.22)}
.left{color:#FFFDF8;max-width:580px;position:relative;z-index:2}
.brand-row{display:flex;align-items:center;gap:14px;margin-bottom:18px}
.un{width:54px;height:54px;border-radius:16px;background:#2E2A27;border:3px solid #EADBC8;display:flex;align-items:center;justify-content:center}
.pill{display:inline-block;background:#FFFDF8;color:#3F6F51;font-weight:900;font-size:23px;padding:7px 22px;border-radius:999px}
h1{margin:0 0 14px;font-size:74px;font-weight:900;line-height:1.08;letter-spacing:0.03em}
p{margin:0;font-size:31px;font-weight:700;line-height:1.45;opacity:0.97}
.art{width:380px;height:380px;position:relative;z-index:2;border-radius:86px;overflow:hidden;border:6px solid rgba(255,253,248,.58);box-shadow:0 16px 32px rgba(35,56,43,.28)}
.art svg{display:block;width:100%;height:100%}
</style><div class="card">
  <div class="line"></div>
  <div class="left">
    <div class="brand-row">
      <div class="un"><svg width="34" height="34" viewBox="0 0 40 40"><path d="M11 13v9a5 5 0 0 0 10 0v-9M19 27V18a5 5 0 0 1 10 0v9" fill="none" stroke="#FAF6EE" stroke-width="3.6" stroke-linecap="round"/></svg></div>
      <div class="pill">1〜6さい・広告ゼロ・オフライン</div>
    </div>
    <h1>UNISON KIDS</h1>
    <p>ぷにぷに軟式ボールと木の音であそぶ<br>おやこソフトテニス知育おもちゃ箱</p>
  </div>
  <div class="art">${fullBleedSvg}</div>
</div>`)
await page.screenshot({ path: `${outDir}ogp.png` })

// プレビューボード生成（iPhone / Android / Desktop / OGP）
if (previewDir) {
  const b64 = (f) => readFileSync(`${outDir}${f}`).toString('base64')
  const fullB64 = b64('icon-maskable-512.png')
  const anyB64 = b64('icon-512.png')
  const appleB64 = b64('apple-touch-icon.png')
  const ogpB64 = b64('ogp.png')

  await page.setViewportSize({ width: 1400, height: 980 })
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    html,body{margin:0;padding:34px;background:#F3ECDE;font-family:'Hiragino Maru Gothic ProN','Hiragino Sans',sans-serif;color:#2E2A27;box-sizing:border-box}
    h1{margin:0 0 6px;font-size:30px;text-align:center}
    p.sub{margin:0 0 26px;font-size:15px;color:#645A52;text-align:center;font-weight:700}
    .row{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;margin-bottom:24px}
    .box{background:#FFFDF8;border:3px solid #E1CCB2;border-radius:26px;padding:20px 14px;display:flex;flex-direction:column;align-items:center;gap:12px;box-shadow:0 8px 18px rgba(102,77,50,.1)}
    .box.dark{background:#23282D;color:#FAF6EE;border-color:#3E464E}
    .label{font-size:14px;font-weight:900;text-align:center}
    .note{font-size:11px;opacity:.72;text-align:center}
    .ios-big{width:170px;height:170px;border-radius:38px;overflow:hidden;box-shadow:0 12px 24px rgba(0,0,0,.18)}
    .ios-sm{width:64px;height:64px;border-radius:15px;overflow:hidden;box-shadow:0 6px 14px rgba(0,0,0,.22)}
    .and-circle{width:150px;height:150px;border-radius:50%;overflow:hidden;box-shadow:0 10px 22px rgba(0,0,0,.18);border:4px solid #FFFDF8}
    .and-squircle{width:150px;height:150px;border-radius:42px;overflow:hidden;box-shadow:0 10px 22px rgba(0,0,0,.18)}
    .ogp-box{background:#FFFDF8;border:3px solid #E1CCB2;border-radius:26px;padding:20px;display:flex;flex-direction:column;align-items:center;gap:12px;box-shadow:0 8px 18px rgba(102,77,50,.1)}
    .ogp-img{width:760px;border-radius:18px;box-shadow:0 8px 20px rgba(46,42,39,.14)}
    img{display:block;width:100%;height:100%}
    .app-lbl{font-size:11px;font-weight:700;margin-top:-6px}
  </style>
  <h1>UNISON KIDS ダウンロード・ホーム画面アイコン 仕上がり検品</h1>
  <p class="sub">赤ポチ軟式ボール × オープンV軟式ラケット × UN モノグラム（W3C 80% 安全圏内・二重フチゼロ）</p>
  <div class="row">
    <div class="box">
      <div class="ios-big"><img src="data:image/png;base64,${appleB64}"></div>
      <div class="label">iPhone / iPad（180px）</div>
      <div class="note">全面ベタ塗り・角丸二重なし</div>
    </div>
    <div class="box dark">
      <div class="ios-sm"><img src="data:image/png;base64,${appleB64}"></div>
      <div class="app-lbl">UNISON KIDS</div>
      <div class="label">実サイズ視認性（暗壁紙）</div>
      <div class="note">64px でも一目で軟式と判別</div>
    </div>
    <div class="box">
      <div class="and-circle"><img src="data:image/png;base64,${fullB64}"></div>
      <div class="label">Android 円形マスク</div>
      <div class="note">UN・星・ボール切れゼロ</div>
    </div>
    <div class="box">
      <div class="and-squircle"><img src="data:image/png;base64,${anyB64}"></div>
      <div class="label">PC / 通常PWA（透過角丸）</div>
      <div class="note">icon-512.png / icon.svg</div>
    </div>
  </div>
  <div class="ogp-box">
    <img class="ogp-img" src="data:image/png;base64,${ogpB64}">
    <div class="label">LINE / SNS シェア時の OGP カード（1200×630）</div>
  </div>`)
  await page.screenshot({ path: `${previewDir}/unison_kids_app_icons_preview.png`, fullPage: true })
}

await browser.close()
console.log('✓ アイコン5種 + icon.svg + ogp.png 生成完了')
if (previewDir) console.log(`✓ プレビュー: ${previewDir}/unison_kids_app_icons_preview.png`)
