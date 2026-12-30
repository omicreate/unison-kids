import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { SCALE_NOTES } from '../audio/toyAudio'
import { voiceKey } from '../audio/voiceKey'
import { allVoiceLines } from '../audio/voiceLines'
import { createKagoState, KAGO_TOSS_MS, putBallInBasket, putInBasket } from '../toys/kago/kagoLogic'
import { advanceRound, COURSE_SETS, createManekkoState, MANEKKO_SPEED_TIMING, RHYTHM_PADS, ROUND_SEQUENCES, startPlayPhase, tapRhythmPad } from '../toys/manekko/manekkoLogic'
import { createOtodamaBalls, OTODAMA_SPEED_CONFIG, pumpLowestAirBall, stepOtodama } from '../toys/otodama/otodamaPhysics'
import { createOyakoState, OYAKO_SPEED_CONFIG, stepOyako } from '../toys/oyako/oyakoLogic'
import { isPalmEdgeTouch } from './balls'
import { bumpPlayCount, defaultProgress, recordMilestone, STAMP_DEFS, unlockStamp } from './storage'

const ROOT = path.resolve(import.meta.dirname, '../..')

function walkFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkFiles(full))
    else if (/\.(tsx?|css|html)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) out.push(full)
  }
  return out
}

describe('otodamaPhysics（60fps物理・空気圧・衝突）', () => {
  it('壁で跳ね返り、一番ぺこぺこなボールへ空気が入る', () => {
    const balls = createOtodamaBalls()
    const lowestBefore = Math.min(...balls.map((b) => b.air))
    expect(lowestBefore).toBeLessThan(0.7)

    const pumped = pumpLowestAirBall(balls)
    const afterTarget = pumped.balls.find((b) => b.id === pumped.targetId)!
    expect(afterTarget.air).toBeGreaterThan(lowestBefore)

    const wallBalls = [{ ...balls[0], x: 11, vx: -40 }]
    const stepped = stepOtodama(wallBalls, 0.04)
    expect(stepped.balls[0].x).toBeGreaterThanOrEqual(12)
    expect(stepped.balls[0].vx).toBeGreaterThan(0)
  })
})

describe('kagoLogic（2ステージ・エラーレス 10フレーム・キャスターカゴ蓄積）', () => {
  it('ちがうカゴを選んでも減点せずやさしいヒントを返す', () => {
    const s = createKagoState(1, 1)
    const r = putBallInBasket(s, 'yellow', s.active[0].id) // 1球目は white
    expect(r.event).toBe('gentle_hint')
    expect(r.next.hintColor).toBe('white')
    expect(r.next.collected.length).toBe(0)
  })

  it('ステージ1(2色)で5こ目 five・10こ目 done になりカゴに溜まる', () => {
    let s = createKagoState(1, 7)
    let sawFive = false
    let sawDone = false
    for (let i = 0; i < 10; i += 1) {
      const target = s.active[0].color
      const r = putInBasket(s, target)
      s = r.next
      if (r.event === 'five') sawFive = true
      if (r.event === 'done') sawDone = true
    }
    expect(sawFive).toBe(true)
    expect(sawDone).toBe(true)
    expect(s.collected.length).toBe(10)
    expect(s.baskets.white.length + s.baskets.yellow.length).toBe(10)
  })

  it('ステージ2(3色)は white / yellow / coral の3カゴを扱う', () => {
    const s = createKagoState(2, 3)
    expect(s.colors).toEqual(['white', 'yellow', 'coral'])
    expect(s.active.length).toBe(3)
  })
})

describe('manekkoLogic（リズム記憶・ヒント）', () => {
  it('まちがえた音でも失敗せず期待パッドを光らせる', () => {
    const s = startPlayPhase(createManekkoState(0))
    const wrong = tapRhythmPad(s, 3)
    expect(wrong.event).toBe('gentle_hint')
    expect(wrong.next.hintPadId).toBe(0)
    const right = tapRhythmPad(wrong.next, 0)
    expect(right.event).toBe('round_clear')
  })

  it('全4ラウンドクリアで all_clear になる', () => {
    let s = createManekkoState(0)
    let allClear = false
    for (let r = 0; r < 4; r += 1) {
      s = startPlayPhase(s)
      for (const padId of s.sequence) {
        const res = tapRhythmPad(s, padId)
        s = res.next
        if (res.event === 'all_clear') allClear = true
      }
      if (!allClear) s = advanceRound(s)
    }
    expect(allClear).toBe(true)
  })
})

describe('oyakoLogic（協力ラリー・放物線Z・ネット揺れ）', () => {
  it('ボールが通り過ぎても失点ではなくカウントをやさしくリセットする', () => {
    const s = { ...createOyakoState('coop', 3), ballY: 1.01, vy: 0.4, bottomX: 0.1, ballX: 0.85, count: 4 }
    const { next, events } = stepOyako(s, 0.05)
    expect(events.some((e) => e.type === 'gentle_reset')).toBe(true)
    expect(next.count).toBe(0)
    expect(next.best).toBe(3)
  })

  it('ひとりモードで下のラケットに当たるとカウントとスイング・しなりが発火する', () => {
    const s = { ...createOyakoState('solo', 0), ballX: 0.5, bottomX: 0.5, ballY: 0.79, vy: 0.5 }
    const { next, events } = stepOyako(s, 0.04)
    expect(events.some((e) => e.type === 'bounce_hit')).toBe(true)
    expect(next.count).toBe(1)
    expect(next.bottomGut).toBeGreaterThan(0.5)
    expect(next.vy).toBeLessThan(0)
  })
})

describe('storage / palms / 12種スタンプ', () => {
  it('スタンプ12種すべてが一意で重複解除を防ぎ、きろく帳の日付を残す', () => {
    expect(STAMP_DEFS.length).toBe(12)
    expect(new Set(STAMP_DEFS.map((x) => x.id)).size).toBe(12)
    const p0 = defaultProgress()
    const r1 = unlockStamp(p0, 'kago_five')
    expect(r1.added).toBe(true)
    const r2 = unlockStamp(r1.next, 'kago_five')
    expect(r2.added).toBe(false)
    const m = recordMilestone(r2.next, 'kago_five', 'かごぽんで 5こ そろえた日', '2026-12-30')
    expect(m.milestones[0].firstDate).toBe('2026-12-30')
    expect(bumpPlayCount(m, 'kago').playCounts.kago).toBe(1)
  })

  it('画面端14pxの手のひら誤タッチを判定する', () => {
    expect(isPalmEdgeTouch(5, 390)).toBe(true)
    expect(isPalmEdgeTouch(385, 390)).toBe(true)
    expect(isPalmEdgeTouch(195, 390)).toBe(false)
  })
})

describe('UNISON KIDS 安全・品質ガバナンス', () => {
  const files = [...walkFiles(path.join(ROOT, 'src')), path.join(ROOT, 'index.html')]

  it('speechSynthesis・外部リンク・禁止語・OS絵文字がゼロである', () => {
    const banned = /ハーフボレー|相方|主審|線審|JSTA|ホークアイ|研究|指導者/
    const emojiRe = /\p{Extended_Pictographic}/u
    for (const f of files) {
      const text = fs.readFileSync(f, 'utf8')
      expect(text, `speechSynthesis in ${f}`).not.toContain('speechSynthesis')
      expect(text, `external anchor in ${f}`).not.toMatch(/<a\b[^>]*href=["']https?:\/\//i)
      expect(text, `banned word in ${f}`).not.toMatch(banned)
      expect(text, `OS emoji in ${f}`).not.toMatch(emojiRe)
    }
  })

  it('すべての voiceLines の mp3 と index.json が同梱されている', () => {
    const indexPath = path.join(ROOT, 'public/voice/index.json')
    expect(fs.existsSync(indexPath)).toBe(true)
    const idx = new Set(JSON.parse(fs.readFileSync(indexPath, 'utf8')) as string[])
    for (const line of allVoiceLines()) {
      const k = voiceKey(line.key)
      expect(idx.has(k), `missing in index.json: ${k}`).toBe(true)
      expect(fs.existsSync(path.join(ROOT, 'public/voice', `${k}.mp3`)), `missing mp3: ${k}.mp3`).toBe(true)
    }
  })

  it('軟式ボール描画に硬式テニスの縫い目曲線が混入していない', () => {
    const targets = [
      path.join(ROOT, 'src/ui/SoftBallSvg.tsx'),
      path.join(ROOT, 'scripts/build-icons.mjs'),
    ]
    for (const f of targets) {
      const text = fs.readFileSync(f, 'utf8')
      expect(text, `seam curve M17 20 in ${f}`).not.toContain('M17 20')
      expect(text, `seam curve M63 20 in ${f}`).not.toContain('M63 20')
      expect(text, `hard-tennis seam comment in ${f}`).not.toContain('ゆるい縫い目')
    }
  })

  it('軟式ラケット描画が一直線軸・オープンVスロート・ワールド座標影を守っている', () => {
    const text = fs.readFileSync(path.join(ROOT, 'src/ui/SoftTennisArt.tsx'), 'utf8')
    expect(text).not.toContain('rotate(24')
    expect(text).toContain('translate(0 7) rotate(')
    expect(text).toContain('M 69.5 34.5')
    expect(text).toContain('M 69.5 61.5')
  })

  it('ドレミファソラシド全8音が純正ハ長調で揃い、おとだま・まねっこに完備されている', () => {
    expect(SCALE_NOTES.map((n) => n.label)).toEqual(['ド', 'レ', 'ミ', 'ファ', 'ソ', 'ラ', 'シ', 'たかいド'])
    for (let i = 1; i < SCALE_NOTES.length; i += 1) {
      expect(SCALE_NOTES[i].hz).toBeGreaterThan(SCALE_NOTES[i - 1].hz)
    }
    expect(createOtodamaBalls().map((b) => b.note)).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
    expect(RHYTHM_PADS.map((p) => p.noteIndex)).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
  })

  it('スタンプの未取得ヒント(howTo)に過去形が混ざらず、1バウンド地点でballZ=0になる', () => {
    for (const def of STAMP_DEFS) {
      expect(def.hint.length).toBeGreaterThan(0)
      expect(def.howTo.length).toBeGreaterThan(0)
      expect(def.howTo, `past tense in howTo for ${def.id}`).not.toMatch(/たよ$/)
    }
    const s = { ...createOyakoState('coop', 0), ballY: 0.71, vy: 0.5 }
    const { next, events } = stepOyako(s, 0.02)
    expect(events.some((e) => e.type === 'court_bounce')).toBe(true)
    expect(next.ballZ).toBeLessThanOrEqual(0.05)
  })

  it('幼児向け難易度ガード：まねっこ最大3音以下・ころころラリー初速がやさしい', () => {
    expect(Math.max(...ROUND_SEQUENCES.map((s) => s.length))).toBeLessThanOrEqual(3)
    expect(ROUND_SEQUENCES[0].length).toBe(1)
    expect(ROUND_SEQUENCES[1].length).toBe(2)
    expect(Math.abs(createOyakoState('solo').vy)).toBeLessThanOrEqual(0.26)
  })

  it('知育メカニズム検証：音高×大きさ勾配・かごぽん勝者保証とおつかい合計10・保護者向け知育解説完備', () => {
    const balls = createOtodamaBalls()
    expect(balls[0].radius).toBeGreaterThan(balls[7].radius)

    const k1 = createKagoState(1, 1)
    expect(k1.quotas.white + k1.quotas.yellow).toBe(10)
    expect(k1.quotas.white).not.toBe(k1.quotas.yellow)

    const k3 = createKagoState(3, 1)
    expect(k3.quotas.white + k3.quotas.yellow + k3.quotas.coral).toBe(10)
    const winners = new Set<string>()
    for (let seed = 1; seed <= 6; seed += 1) {
      const s = createKagoState(3, seed)
      expect(s.quotas.white + s.quotas.yellow + s.quotas.coral).toBe(10)
      const vals = [s.quotas.white, s.quotas.yellow, s.quotas.coral]
      const maxVal = Math.max(...vals)
      expect(vals.filter((v) => v === maxVal).length).toBe(1)
      winners.add(s.colors[vals.indexOf(maxVal)])
    }
    expect(winners.size).toBe(3)

    expect(COURSE_SETS.length).toBe(5)
    expect(COURSE_SETS.map((c) => c.label)).toContain('ちょうちょ')
    expect(COURSE_SETS.map((c) => c.label)).toContain('おまかせ')
    for (const c of COURSE_SETS) {
      for (const r of c.rounds) expect(r.length).toBeLessThanOrEqual(3)
    }

    const feverState = {
      ...createOyakoState('solo', 0),
      stars: 4,
      star: { x: 0.5, y: 0.5, note: 4 },
      ballX: 0.5,
      ballY: 0.49,
      vx: 0,
      vy: 0.2,
    }
    const feverRes = stepOyako(feverState, 0.02)
    expect(feverRes.events.some((e) => e.type === 'star_fever')).toBe(true)

    const parents = fs.readFileSync(path.join(ROOT, 'src/shell/ParentsModal.tsx'), 'utf8')
    expect(parents).toContain('4つのおもちゃで そだつ力')
    expect(parents).toContain('ぷにぷに おとだま')
    expect(parents).toContain('いろ・かず かごぽん！')
    expect(parents).toContain('おとまね ラリー')
    expect(parents).toContain('ぽんぽん ラリー')
  })

  it('3段階はやさ設定（初期ゆっくり）が全4箱で単調に調整されている', () => {
    expect(defaultProgress().playSpeed).toBe('slow')

    expect(MANEKKO_SPEED_TIMING.slow.demoFlightMs).toBeGreaterThanOrEqual(700)
    expect(MANEKKO_SPEED_TIMING.slow.demoFlightMs).toBeGreaterThan(MANEKKO_SPEED_TIMING.normal.demoFlightMs)
    expect(MANEKKO_SPEED_TIMING.normal.demoFlightMs).toBeGreaterThan(MANEKKO_SPEED_TIMING.fast.demoFlightMs)

    expect(KAGO_TOSS_MS.slow).toBeGreaterThanOrEqual(500)
    expect(KAGO_TOSS_MS.slow).toBeGreaterThan(KAGO_TOSS_MS.normal)
    expect(KAGO_TOSS_MS.normal).toBeGreaterThan(KAGO_TOSS_MS.fast)

    expect(OYAKO_SPEED_CONFIG.slow.baseVy).toBeLessThan(OYAKO_SPEED_CONFIG.normal.baseVy)
    expect(OYAKO_SPEED_CONFIG.normal.baseVy).toBeLessThan(OYAKO_SPEED_CONFIG.fast.baseVy)

    expect(OTODAMA_SPEED_CONFIG.slow.moveMul).toBeLessThan(OTODAMA_SPEED_CONFIG.normal.moveMul)
    expect(OTODAMA_SPEED_CONFIG.normal.moveMul).toBeLessThan(OTODAMA_SPEED_CONFIG.fast.moveMul)
  })

  it('ホーム画面アイコン全種・manifest(any/maskable)・生成スクリプト衛生を担保している', () => {
    const publicDir = path.join(ROOT, 'public')
    const iconFiles = [
      'icon.svg',
      'apple-touch-icon.png',
      'icon-192.png',
      'icon-512.png',
      'icon-maskable-192.png',
      'icon-maskable-512.png',
      'ogp.png',
    ]
    for (const f of iconFiles) {
      const full = path.join(publicDir, f)
      expect(fs.existsSync(full), `missing icon: ${f}`).toBe(true)
      expect(fs.statSync(full).size, `icon too small: ${f}`).toBeGreaterThan(500)
    }

    const manifest = JSON.parse(fs.readFileSync(path.join(publicDir, 'manifest.webmanifest'), 'utf8')) as {
      icons: { purpose?: string; src: string }[]
    }
    expect(manifest.icons.some((i) => i.purpose === 'any')).toBe(true)
    expect(manifest.icons.some((i) => i.purpose === 'maskable')).toBe(true)

    const buildScript = fs.readFileSync(path.join(ROOT, 'scripts/build-icons.mjs'), 'utf8')
    expect(buildScript).not.toContain('M17 20')
    expect(buildScript).not.toContain('M63 20')
    expect(buildScript).not.toContain('ゆるい縫い目')
    expect(buildScript).not.toContain('/Users/')
  })
})
