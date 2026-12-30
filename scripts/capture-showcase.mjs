// v2.0 高品質化 8画面ショーケースPNG + 実機プレイ動画MP4 を生成（目視＆動画検品用）
import { execFileSync, spawn } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require('@playwright/test')

const ARTIFACT_DIR = process.env.OUT_DIR || new URL('../dist-showcase', import.meta.url).pathname
mkdirSync(ARTIFACT_DIR, { recursive: true })
const OUT_PNG = `${ARTIFACT_DIR}/unison_kids_v2_highcraft_8screens.png`
const OUT_MP4 = `${ARTIFACT_DIR}/unison_kids_v2_gameplay.mp4`
const VIDEO_TMP = '/tmp/unison_kids_vid_tmp'
mkdirSync(VIDEO_TMP, { recursive: true })

const srv = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', '4179', '--strictPort'], {
  cwd: new URL('../', import.meta.url).pathname,
  stdio: 'ignore',
})
const url = 'http://127.0.0.1:4179/unison-kids/'
for (let i = 0; i < 40; i += 1) {
  try {
    const res = await fetch(url)
    if (res.ok) break
  } catch {}
  await new Promise((r) => setTimeout(r, 150))
}

try {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] })
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    recordVideo: { dir: VIDEO_TMP, size: { width: 390, height: 844 } },
  })
  const page = await ctx.newPage()
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(450)

  const shots = []
  const take = async (label) => {
    const buf = await page.screenshot({ type: 'png' })
    shots.push({ label, data: buf.toString('base64') })
  }

  // 1. ホーム
  await take('1. おもちゃ棚（赤ポチ軟式球）')

  // 2. おとだま物理＆8音なぞり木琴＆おうたガイド＆空気入れ
  await page.getByRole('button', { name: /ぷにぷに おとだま/ }).click()
  await page.waitForTimeout(450)
  await page.getByRole('button', { name: /おうたモード/ }).click()
  await page.waitForTimeout(180)
  const xyloBox = await page.locator('.otodama-xylophone').boundingBox()
  if (xyloBox) {
    await page.mouse.move(xyloBox.x + xyloBox.width * 0.08, xyloBox.y + xyloBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(xyloBox.x + xyloBox.width * 0.92, xyloBox.y + xyloBox.height / 2, { steps: 10 })
    await page.mouse.up()
  }
  await page.waitForTimeout(180)
  await page.getByRole('button', { name: 'くうきいれ' }).click()
  await page.waitForTimeout(160)
  await take('2. おとだま（8音木琴・おうたガイド）')
  await page.waitForTimeout(400)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(250)

  // 3. かごぽん 2いろ（玉が溜まるキャスターカゴ）
  await page.getByRole('button', { name: /いろ・かず かごぽん/ }).click()
  await page.waitForTimeout(400)
  for (let i = 0; i < 4; i += 1) {
    await page.getByRole('button', { name: i % 2 === 0 ? 'しろの かご' : 'きいろの かご' }).click()
    await page.waitForTimeout(320)
  }
  await take('3. かごぽん（玉が溜まるキャスターカゴ）')

  // 4. かごぽん 3いろ ステージ2
  await page.getByRole('button', { name: '3いろ' }).click()
  await page.waitForTimeout(350)
  await page.getByRole('button', { name: 'しろの かご' }).click()
  await page.waitForTimeout(240)
  await page.getByRole('button', { name: 'きいろの かご' }).click()
  await page.waitForTimeout(240)
  await page.getByRole('button', { name: 'ももの かご' }).click()
  await page.waitForTimeout(300)
  await take('4. かごぽん 3いろステージ2')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(250)

  // 5. おとまね ラリー ネット越しコーチ実演（ゆっくり760ms飛球の途中）
  await page.getByRole('button', { name: /おとまね ラリー/ }).click()
  await page.waitForTimeout(920)
  await take('5. おとまねラリー（ゆっくり飛球）')
  await page.waitForTimeout(700)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(250)

  // 6. ぽんぽん ラリー（能動移動＋ドレミほしリング＋4色進化）
  await page.getByRole('button', { name: /ぽんぽん ラリー/ }).click()
  await page.getByRole('button', { name: 'ひとりで' }).click()
  const courtBox = await page.locator('.oyako-court').boundingBox()
  if (courtBox) {
    await page.mouse.move(courtBox.x + courtBox.width * 0.62, courtBox.y + courtBox.height * 0.85)
    await page.mouse.down()
    await page.waitForTimeout(700)
    await page.mouse.move(courtBox.x + courtBox.width * 0.48, courtBox.y + courtBox.height * 0.85, { steps: 6 })
    await page.mouse.up()
  }
  await page.waitForTimeout(250)
  await take('6. ぽんぽんラリー（ほしリング・4色進化）')
  await page.waitForTimeout(650)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(250)

  // 7. スタンプ絵本（12種専用イラスト印鑑）＋ おうちのかた知育ガイド
  await page.getByRole('button', { name: /スタンプ えほん/ }).click()
  await page.waitForTimeout(450)
  await take('7. 12種専用イラスト印鑑スタンプ絵本')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(250)

  // 8. おうちのかた画面（4つのおもちゃで そだつ力）→ おやすみ布団かけ
  await page.getByRole('button', { name: 'おうちのかたへ' }).click()
  const eq = await page.locator('.gate-eq').innerText()
  const m = eq.match(/(\d+)\s*×\s*(\d+)/)
  await page.getByRole('button', { name: String(Number(m[1]) * Number(m[2])), exact: true }).click()
  await page.waitForTimeout(400)
  await take('8. おうちのかたへ（知育のしくみ解説）')
  await page.getByRole('button', { name: 'おやすみ おふとん画面を ためす' }).click()
  await page.waitForTimeout(450)
  await page.getByRole('button', { name: 'おふとんを かける' }).click()
  await page.waitForTimeout(800)

  const vidPath = await page.video().path()
  await ctx.close()

  // MP4 変換（H.264 / yuv420p）
  execFileSync('ffmpeg', [
    '-y', '-i', vidPath,
    '-vf', 'scale=390:-2,fps=30',
    '-c:v', 'libx264', '-crf', '22', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    OUT_MP4,
  ], { stdio: 'ignore' })

  // 4x2 高解像度8画面ボード合成
  const boardPage = await browser.newPage({ viewport: { width: 1700, height: 1820 }, deviceScaleFactor: 1 })
  await boardPage.setContent(`<!doctype html><meta charset="utf-8"><style>
    html,body{margin:0;padding:28px;background:#F3ECDE;font-family:'Hiragino Maru Gothic ProN','Hiragino Sans',sans-serif;box-sizing:border-box}
    h1{margin:0 0 20px;font-size:32px;color:#2E2A27;text-align:center}
    .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
    .item{display:flex;flex-direction:column;align-items:center;gap:10px}
    .frame{width:380px;border-radius:28px;overflow:hidden;border:6px solid #E1CCB2;box-shadow:0 12px 28px rgba(102,77,50,.18);background:#FAF6EE}
    .frame img{display:block;width:100%}
    .lbl{font-size:17px;font-weight:900;color:#4F3A24;background:#FFFDF8;padding:6px 16px;border-radius:999px;border:2px solid #EADBC8}
  </style>
  <h1>UNISON KIDS v2.0 高品質化（60fps物理・本物軟式道具造形・12種専用印鑑）8画面検品</h1>
  <div class="grid">
    ${shots.map((s) => `<div class="item"><div class="frame"><img src="data:image/png;base64,${s.data}"></div><div class="lbl">${s.label}</div></div>`).join('')}
  </div>`)
  await boardPage.waitForTimeout(250)
  await boardPage.screenshot({ path: OUT_PNG, fullPage: true })
  await browser.close()
  console.log('✓ 8画面ボード:', OUT_PNG)
  console.log('✓ プレイ動画MP4:', OUT_MP4)
} finally {
  srv.kill('SIGTERM')
  rmSync(VIDEO_TMP, { recursive: true, force: true })
}
