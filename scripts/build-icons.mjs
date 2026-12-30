// 全画面ベタ塗りの北欧絵本アイコン（角の黒フチ防止）＋ OGP 1200x630 を生成
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require('@playwright/test')

const outDir = new URL('../public/', import.meta.url).pathname
mkdirSync(outDir, { recursive: true })

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#FAF6EE"/>
  <rect x="44" y="44" width="424" height="424" rx="112" fill="#8AB99B"/>
  <rect x="64" y="64" width="384" height="384" rx="96" fill="none" stroke="#FFFDF8" stroke-width="10" stroke-opacity="0.72"/>
  <ellipse cx="256" cy="396" rx="116" ry="24" fill="rgba(46,42,39,0.14)"/>
  <circle cx="256" cy="248" r="134" fill="#FFFFFF" stroke="#8C6D4E" stroke-width="14"/>
  <path d="M132 272a134 134 0 0 0 248 0 140 104 0 0 1-248 0Z" fill="#E5DCCB" opacity="0.7"/>
  <ellipse cx="204" cy="176" rx="36" ry="20" transform="rotate(-24 204 176)" fill="#FFFFFF" opacity="0.75"/>
  <ellipse cx="192" cy="264" rx="24" ry="15" fill="#F29489" opacity="0.62"/>
  <ellipse cx="320" cy="264" rx="24" ry="15" fill="#F29489" opacity="0.62"/>
  <circle cx="216" cy="232" r="15" fill="#2E2A27"/>
  <circle cx="296" cy="232" r="15" fill="#2E2A27"/>
  <circle cx="221" cy="227" r="5" fill="#FFFFFF"/>
  <circle cx="301" cy="227" r="5" fill="#FFFFFF"/>
  <path d="M228 272c12 20 44 20 56 0" fill="none" stroke="#2E2A27" stroke-width="12" stroke-linecap="round"/>
  <circle cx="378" cy="126" r="46" fill="#FAD860" stroke="#8C6D4E" stroke-width="10"/>
  <path d="M378 98l8 16 18 2-13 12 4 18-17-9-17 9 4-18-13-12 18-2Z" fill="#FFFDF8"/>
</svg>`

writeFileSync(`${outDir}icon.svg`, iconSvg)

const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] })
const page = await browser.newPage()

const sizes = [
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-512.png', size: 512 },
  { name: 'icon-maskable-192.png', size: 192 },
  { name: 'icon-maskable-512.png', size: 512 },
  { name: 'apple-touch-icon.png', size: 180 },
]

for (const s of sizes) {
  await page.setViewportSize({ width: s.size, height: s.size })
  await page.setContent(`<!doctype html><style>html,body{margin:0;padding:0;width:${s.size}px;height:${s.size}px;background:#FAF6EE;overflow:hidden}svg{display:block;width:${s.size}px;height:${s.size}px}</style>${iconSvg}`)
  await page.screenshot({ path: `${outDir}${s.name}`, omitBackground: false })
}

// OGP 1200x630
await page.setViewportSize({ width: 1200, height: 630 })
await page.setContent(`<!doctype html><meta charset="utf-8"><style>
html,body{margin:0;padding:0;width:1200px;height:630px;background:#FAF6EE;font-family:'Hiragino Maru Gothic ProN','Hiragino Sans',sans-serif;overflow:hidden;display:flex;align-items:center;justify-content:center}
.card{width:1100px;height:530px;border-radius:48px;background:linear-gradient(135deg,#96C2A7 0%,#7CA98C 100%);border:10px solid #EADBC8;display:flex;align-items:center;justify-content:space-between;padding:0 72px;box-sizing:border-box;position:relative}
.left{color:#FFFDF8;max-width:600px}
.pill{display:inline-block;background:#FFFDF8;color:#4F795F;font-weight:900;font-size:26px;padding:8px 24px;border-radius:999px;margin-bottom:22px}
h1{margin:0 0 18px;font-size:74px;font-weight:900;line-height:1.1;letter-spacing:0.03em}
p{margin:0;font-size:32px;font-weight:700;line-height:1.45;opacity:0.96}
.balls{display:flex;gap:16px;align-items:flex-end}
</style><div class="card">
  <div class="left">
    <div class="pill">1〜6さい・広告ゼロ・オフライン</div>
    <h1>UNISON KIDS</h1>
    <p>ぷにぷにゴムボールと木の音であそぶ<br>おやこソフトテニスちいく</p>
  </div>
  <div class="balls">
    <svg width="160" height="160" viewBox="0 0 80 80"><ellipse cx="40" cy="72" rx="22" ry="5" fill="rgba(46,42,39,.18)"/><circle cx="40" cy="39" r="30" fill="#FFFFFF" stroke="#8C6D4E" stroke-width="3.2"/><ellipse cx="26" cy="43" rx="5.5" ry="3.4" fill="#F29489" opacity=".6"/><ellipse cx="54" cy="43" rx="5.5" ry="3.4" fill="#F29489" opacity=".6"/><circle cx="31" cy="36" r="3.5" fill="#2E2A27"/><circle cx="49" cy="36" r="3.5" fill="#2E2A27"/><path d="M34 45c2.5 4.2 9.5 4.2 12 0" fill="none" stroke="#2E2A27" stroke-width="2.8" stroke-linecap="round"/></svg>
    <svg width="190" height="190" viewBox="0 0 80 80"><ellipse cx="40" cy="72" rx="22" ry="5" fill="rgba(46,42,39,.18)"/><circle cx="40" cy="39" r="30" fill="#FAD860" stroke="#8C6D4E" stroke-width="3.2"/><ellipse cx="26" cy="43" rx="5.5" ry="3.4" fill="#F29489" opacity=".6"/><ellipse cx="54" cy="43" rx="5.5" ry="3.4" fill="#F29489" opacity=".6"/><path d="M27 36c2-4 6-4 8 0M45 36c2-4 6-4 8 0" fill="none" stroke="#2E2A27" stroke-width="3.2" stroke-linecap="round"/><path d="M33 44c2.5 6.5 11.5 6.5 14 0Z" fill="#D97B72" stroke="#2E2A27" stroke-width="2.2"/></svg>
  </div>
</div>`)
await page.screenshot({ path: `${outDir}ogp.png` })

await browser.close()
console.log('✓ アイコン5種 + icon.svg + ogp.png 生成完了')
