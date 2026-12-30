// UNISON KIDS ホーム画面アイコン（assets-src/app-icon-master.png の 3D クラフト原画から全OS規格・OGP を書き出し）
// PREVIEW_DIR を指定すると端末別仕上がり検品ボードも生成する
import { mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require('@playwright/test')

const masterPath = new URL('../assets-src/app-icon-master.png', import.meta.url).pathname
const outDir = new URL('../public/', import.meta.url).pathname
mkdirSync(outDir, { recursive: true })
const previewDir = process.env.PREVIEW_DIR || ''
if (previewDir) mkdirSync(previewDir, { recursive: true })

const masterB64 = readFileSync(masterPath).toString('base64')
const masterUri = `data:image/png;base64,${masterB64}`

const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] })
const page = await browser.newPage({ deviceScaleFactor: 1 })

const renderFromMaster = async ({ name, size, transparent, radiusPct = 0, destDir = outDir }) => {
  await page.setViewportSize({ width: size, height: size })
  const boxStyle = transparent
    ? `width:${size}px;height:${size}px;border-radius:${radiusPct}%;overflow:hidden;position:relative;box-sizing:border-box;`
    : `width:${size}px;height:${size}px;overflow:hidden;position:relative;`
  const rim = transparent
    ? `<div style="position:absolute;inset:0;border-radius:${radiusPct}%;box-shadow:inset 0 0 0 ${Math.max(1.5, Math.round(size * 0.008))}px rgba(255,253,248,0.28);pointer-events:none"></div>`
    : ''
  await page.setContent(`<!doctype html><style>
    html,body{margin:0;padding:0;width:${size}px;height:${size}px;background:${transparent ? 'transparent' : '#5E8F71'};overflow:hidden}
    .box{${boxStyle}}
    img{display:block;width:100%;height:100%;object-fit:cover;image-rendering:auto}
  </style><div class="box"><img src="${masterUri}" alt="" />${rim}</div>`)
  await page.screenshot({ path: `${destDir}${name}`, omitBackground: transparent })
}

// iOS ホーム画面（全面ベタ塗り・角丸二重なし） & Android Adaptive Maskable
await renderFromMaster({ name: 'apple-touch-icon.png', size: 180, transparent: false })
await renderFromMaster({ name: 'icon-maskable-192.png', size: 192, transparent: false })
await renderFromMaster({ name: 'icon-maskable-512.png', size: 512, transparent: false })

// 通常 PWA / デスクトップ / タブアイコン（透過角丸スクワークル）
await renderFromMaster({ name: 'icon-192.png', size: 192, transparent: true, radiusPct: 22.5 })
await renderFromMaster({ name: 'icon-512.png', size: 512, transparent: true, radiusPct: 22.5 })

// OGP 1200x630（3Dクラフトアイコン主役 × UNモノグラム × 端正なタイポグラフィ）
await page.setViewportSize({ width: 1200, height: 630 })
await page.setContent(`<!doctype html><meta charset="utf-8"><style>
html,body{margin:0;padding:0;width:1200px;height:630px;background:#FAF6EE;font-family:'Hiragino Maru Gothic ProN','Hiragino Sans',sans-serif;overflow:hidden;display:flex;align-items:center;justify-content:center}
.card{width:1104px;height:534px;border-radius:48px;background:linear-gradient(135deg,#8EC1A1 0%,#56886A 100%);border:10px solid #EADBC8;display:flex;align-items:center;justify-content:space-between;padding:0 64px;box-sizing:border-box;position:relative;overflow:hidden;box-shadow:0 20px 42px rgba(46,42,39,.14)}
.line{position:absolute;left:0;right:0;bottom:76px;height:4px;background:rgba(255,253,248,.22)}
.left{color:#FFFDF8;max-width:560px;position:relative;z-index:2}
.brand-row{display:flex;align-items:center;gap:14px;margin-bottom:20px}
.un{width:54px;height:54px;border-radius:16px;background:#2E2A27;border:3px solid #EADBC8;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 14px rgba(35,56,43,.24)}
.pill{display:inline-block;background:#FFFDF8;color:#3F6F51;font-weight:900;font-size:23px;padding:7px 22px;border-radius:999px;box-shadow:0 6px 14px rgba(35,56,43,.14)}
h1{margin:0 0 14px;font-size:74px;font-weight:900;line-height:1.06;letter-spacing:0.03em;text-shadow:0 4px 12px rgba(35,56,43,.18)}
p{margin:0;font-size:30px;font-weight:700;line-height:1.48;opacity:0.98}
.art{width:388px;height:388px;position:relative;z-index:2;border-radius:88px;overflow:hidden;border:6px solid rgba(255,253,248,.65);box-shadow:0 22px 44px rgba(27,48,35,.34)}
.art img{display:block;width:100%;height:100%;object-fit:cover}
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
  <div class="art"><img src="${masterUri}" alt="" /></div>
</div>`)
await page.screenshot({ path: `${outDir}ogp.png` })

// プレビューボード生成（iPhone / Android / Desktop / OGP）
if (previewDir) {
  const b64 = (f) => readFileSync(`${outDir}${f}`).toString('base64')
  const fullB64 = b64('icon-maskable-512.png')
  const anyB64 = b64('icon-512.png')
  const appleB64 = b64('apple-touch-icon.png')
  const ogpB64 = b64('ogp.png')

  await page.setViewportSize({ width: 1400, height: 1000 })
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    html,body{margin:0;padding:34px;background:#F3ECDE;font-family:'Hiragino Maru Gothic ProN','Hiragino Sans',sans-serif;color:#2E2A27;box-sizing:border-box}
    h1{margin:0 0 6px;font-size:30px;text-align:center}
    p.sub{margin:0 0 26px;font-size:15px;color:#645A52;text-align:center;font-weight:700}
    .row{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;margin-bottom:24px}
    .box{background:#FFFDF8;border:3px solid #E1CCB2;border-radius:26px;padding:20px 14px;display:flex;flex-direction:column;align-items:center;gap:12px;box-shadow:0 8px 18px rgba(102,77,50,.1)}
    .box.dark{background:#1F2429;color:#FAF6EE;border-color:#384048}
    .label{font-size:14px;font-weight:900;text-align:center}
    .note{font-size:11px;opacity:.74;text-align:center}
    .ios-big{width:170px;height:170px;border-radius:38px;overflow:hidden;box-shadow:0 14px 28px rgba(0,0,0,.22)}
    .ios-row{display:flex;align-items:center;gap:18px;padding:10px 0}
    .ios-sm{width:64px;height:64px;border-radius:15px;overflow:hidden;box-shadow:0 6px 14px rgba(0,0,0,.28)}
    .ios-light-bg{padding:12px;border-radius:18px;background:#F2F4F7;color:#2E2A27;display:flex;flex-direction:column;align-items:center;gap:6px}
    .ios-dark-col{display:flex;flex-direction:column;align-items:center;gap:6px}
    .and-circle{width:154px;height:154px;border-radius:50%;overflow:hidden;box-shadow:0 12px 24px rgba(0,0,0,.2);border:4px solid #FFFDF8}
    .and-squircle{width:154px;height:154px;border-radius:35px;overflow:hidden;box-shadow:0 12px 24px rgba(0,0,0,.2)}
    .ogp-box{background:#FFFDF8;border:3px solid #E1CCB2;border-radius:26px;padding:20px;display:flex;flex-direction:column;align-items:center;gap:12px;box-shadow:0 8px 18px rgba(102,77,50,.1)}
    .ogp-img{width:760px;border-radius:18px;box-shadow:0 10px 24px rgba(46,42,39,.16)}
    img{display:block;width:100%;height:100%;object-fit:cover}
    .app-lbl{font-size:10.5px;font-weight:700}
  </style>
  <h1>UNISON KIDS アプリアイコン v3（App Store 立体クラフト品質）仕上がり検品</h1>
  <p class="sub">つるっと中空ゴム軟式球（赤ポチ・縫い目ゼロ） × ブナ木＆コーラル オープンV軟式ラケット</p>
  <div class="row">
    <div class="box">
      <div class="ios-big"><img src="data:image/png;base64,${appleB64}"></div>
      <div class="label">iPhone / iPad（180px）</div>
      <div class="note">全面ベタ塗り・角丸二重なし</div>
    </div>
    <div class="box dark">
      <div class="ios-row">
        <div class="ios-dark-col">
          <div class="ios-sm"><img src="data:image/png;base64,${appleB64}"></div>
          <span class="app-lbl">UNISON</span>
        </div>
        <div class="ios-light-bg">
          <div class="ios-sm"><img src="data:image/png;base64,${appleB64}"></div>
          <span class="app-lbl">UNISON</span>
        </div>
      </div>
      <div class="label">実サイズ視認性（暗 / 明壁紙）</div>
      <div class="note">64px でも一目で軟式ボールと判別</div>
    </div>
    <div class="box">
      <div class="and-circle"><img src="data:image/png;base64,${fullB64}"></div>
      <div class="label">Android 円形マスク</div>
      <div class="note">グリップエンドの収まりも要確認</div>
    </div>
    <div class="box">
      <div class="and-squircle"><img src="data:image/png;base64,${anyB64}"></div>
      <div class="label">PC / 通常PWA（透過角丸）</div>
      <div class="note">icon-512.png（透過22.5%角丸）</div>
    </div>
  </div>
  <div class="ogp-box">
    <img class="ogp-img" src="data:image/png;base64,${ogpB64}">
    <div class="label">LINE / SNS シェア時の OGP カード（1200×630）</div>
  </div>`)
  await page.screenshot({ path: `${previewDir}/unison_kids_app_icons_preview.png`, fullPage: true })
}

await browser.close()
console.log('✓ アイコン5種 + ogp.png 生成完了（3Dクラフト原画ベース）')
if (previewDir) console.log(`✓ プレビュー: ${previewDir}/unison_kids_app_icons_preview.png`)
