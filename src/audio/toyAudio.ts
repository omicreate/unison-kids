// リビングで耳が疲れない WebAudio 音響エンジン（効果音バス/ボイスバス完全分離・純正8音・軟式ゴム/木枠/オムニ砂芝）
// DynamicsCompressor リミッター＋7.5kHzローパス経由で連打でも音割れ・耳疲れゼロ。

export type SoundMode = 'voice_and_sound' | 'sound_only' | 'silent'

export const SCALE_NOTES = [
  { index: 0, label: 'ド', shortLabel: 'ド', ariaLabel: 'ド', hz: 261.63 },
  { index: 1, label: 'レ', shortLabel: 'レ', ariaLabel: 'レ', hz: 293.66 },
  { index: 2, label: 'ミ', shortLabel: 'ミ', ariaLabel: 'ミ', hz: 329.63 },
  { index: 3, label: 'ファ', shortLabel: 'ファ', ariaLabel: 'ファ', hz: 349.23 },
  { index: 4, label: 'ソ', shortLabel: 'ソ', ariaLabel: 'ソ', hz: 392.0 },
  { index: 5, label: 'ラ', shortLabel: 'ラ', ariaLabel: 'ラ', hz: 440.0 },
  { index: 6, label: 'シ', shortLabel: 'シ', ariaLabel: 'シ', hz: 493.88 },
  { index: 7, label: 'たかいド', shortLabel: 'ド↑', ariaLabel: 'たかいド', hz: 523.25 },
] as const

let ctx: AudioContext | null = null
let sfxGain: GainNode | null = null
let voiceGain: GainNode | null = null
let sfxLowpass: BiquadFilterNode | null = null
let limiter: DynamicsCompressorNode | null = null
let noiseBuf: AudioBuffer | null = null
let unlockedSilent = false
let currentMode: SoundMode = 'voice_and_sound'

function humanize(amount = 0.04): number {
  return 1 + (Math.random() - 0.5) * amount
}

export function setAudioMode(mode: SoundMode): void {
  currentMode = mode
  if (ctx && sfxGain && voiceGain) {
    sfxGain.gain.setTargetAtTime(mode === 'silent' ? 0 : 0.85, ctx.currentTime, 0.03)
    voiceGain.gain.setTargetAtTime(mode === 'voice_and_sound' ? 0.95 : 0, ctx.currentTime, 0.03)
  }
}

export function getAudioMode(): SoundMode {
  return currentMode
}

export function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    try {
      ctx = new AudioCtx()
      limiter = ctx.createDynamicsCompressor()
      limiter.threshold.value = -10
      limiter.knee.value = 18
      limiter.ratio.value = 8
      limiter.attack.value = 0.005
      limiter.release.value = 0.14
      limiter.connect(ctx.destination)

      sfxLowpass = ctx.createBiquadFilter()
      sfxLowpass.type = 'lowpass'
      sfxLowpass.frequency.value = 7500
      sfxLowpass.Q.value = 0.5
      sfxLowpass.connect(limiter)

      sfxGain = ctx.createGain()
      sfxGain.gain.value = currentMode === 'silent' ? 0 : 0.85
      sfxGain.connect(sfxLowpass)

      voiceGain = ctx.createGain()
      voiceGain.gain.value = currentMode === 'voice_and_sound' ? 0.95 : 0
      voiceGain.connect(limiter)
    } catch {
      return null
    }
  }
  return ctx
}

/** 効果音バス（ボイス再生時のみ自動ダッキング） */
export function getSfxNode(): GainNode | null {
  getAudioContext()
  return sfxGain
}

/** ボイス専用バス（自己ダッキング非対象） */
export function getVoiceNode(): GainNode | null {
  getAudioContext()
  return voiceGain
}

/** 後方互換 */
export function getMasterNode(): GainNode | null {
  return getSfxNode()
}

function getNoiseBuffer(a: AudioContext): AudioBuffer {
  if (!noiseBuf || noiseBuf.sampleRate !== a.sampleRate) {
    const len = Math.floor(a.sampleRate * 0.25)
    noiseBuf = a.createBuffer(1, len, a.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < len; i += 1) d[i] = Math.random() * 2 - 1
  }
  return noiseBuf
}

export function unlockToyAudio(): void {
  const a = getAudioContext()
  if (!a) return
  if (a.state === 'suspended') a.resume().catch(() => {})
  if (!unlockedSilent) {
    unlockedSilent = true
    try {
      const b = a.createBuffer(1, 1, a.sampleRate)
      const s = a.createBufferSource()
      s.buffer = b
      s.connect(a.destination)
      s.start(0)
    } catch {}
  }
}

export function setDucking(duck: boolean): void {
  if (!sfxGain || !ctx || currentMode === 'silent') return
  sfxGain.gain.setTargetAtTime(duck ? 0.40 : 0.85, ctx.currentTime, 0.05)
}

/** ローズウッド木琴（マリンバ）の単音 — 純正ハ長調＋毛糸マレット打撃感 */
export function playMarimba(noteIndex: number, volume = 0.32): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getSfxNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const now = a.currentTime
  const freq = SCALE_NOTES[((noteIndex % SCALE_NOTES.length) + SCALE_NOTES.length) % SCALE_NOTES.length].hz

  const osc1 = a.createOscillator()
  osc1.type = 'sine'
  osc1.frequency.setValueAtTime(freq * 1.012, now)
  osc1.frequency.exponentialRampToValueAtTime(freq, now + 0.008)

  const osc2 = a.createOscillator()
  osc2.type = 'sine'
  osc2.frequency.setValueAtTime(freq * 4, now)

  const env1 = a.createGain()
  env1.gain.setValueAtTime(0.0001, now)
  env1.gain.linearRampToValueAtTime(volume, now + 0.006)
  env1.gain.exponentialRampToValueAtTime(0.0001, now + 0.44)

  const env2 = a.createGain()
  env2.gain.setValueAtTime(0.0001, now)
  env2.gain.linearRampToValueAtTime(volume * 0.22 * humanize(0.1), now + 0.003)
  env2.gain.exponentialRampToValueAtTime(0.0001, now + 0.058)

  osc1.connect(env1).connect(out)
  osc2.connect(env2).connect(out)
  osc1.start(now)
  osc2.start(now)
  osc1.stop(now + 0.48)
  osc2.stop(now + 0.07)

  // 毛糸バチの「コッ」
  const noise = a.createBufferSource()
  noise.buffer = getNoiseBuffer(a)
  const bp = a.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(Math.min(3600, freq * 3), now)
  bp.Q.value = 3.2
  const nEnv = a.createGain()
  nEnv.gain.setValueAtTime(0.0001, now)
  nEnv.gain.linearRampToValueAtTime(volume * 0.12, now + 0.002)
  nEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.014)
  noise.connect(bp).connect(nEnv).connect(out)
  noise.start(now)
  noise.stop(now + 0.02)
}

/** 澄んだカリンバ（木箱共鳴＋純オクターブ倍音で和音が濁らない） */
export function playKalimba(noteIndex: number, volume = 0.24, delaySec = 0): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getSfxNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const start = a.currentTime + delaySec
  const baseHz = SCALE_NOTES[((noteIndex % SCALE_NOTES.length) + SCALE_NOTES.length) % SCALE_NOTES.length].hz
  const f0 = baseHz * 2

  const main = a.createOscillator()
  main.type = 'sine'
  main.frequency.setValueAtTime(f0, start)
  const mEnv = a.createGain()
  mEnv.gain.setValueAtTime(0.0001, start)
  mEnv.gain.linearRampToValueAtTime(volume, start + 0.003)
  mEnv.gain.exponentialRampToValueAtTime(0.0001, start + 0.78)
  main.connect(mEnv).connect(out)

  const box = a.createOscillator()
  box.type = 'sine'
  box.frequency.setValueAtTime(baseHz, start)
  const bEnv = a.createGain()
  bEnv.gain.setValueAtTime(0.0001, start)
  bEnv.gain.linearRampToValueAtTime(volume * 0.18, start + 0.01)
  bEnv.gain.exponentialRampToValueAtTime(0.0001, start + 0.28)
  box.connect(bEnv).connect(out)

  const oct = a.createOscillator()
  oct.type = 'sine'
  oct.frequency.setValueAtTime(f0 * 2, start)
  const oEnv = a.createGain()
  oEnv.gain.setValueAtTime(0.0001, start)
  oEnv.gain.linearRampToValueAtTime(volume * 0.09, start + 0.002)
  oEnv.gain.exponentialRampToValueAtTime(0.0001, start + 0.16)
  oct.connect(oEnv).connect(out)

  main.start(start)
  box.start(start)
  oct.start(start)
  main.stop(start + 0.82)
  box.stop(start + 0.32)
  oct.stop(start + 0.19)
}

/** 中空ソフトテニスゴムボールの「ぽよん／ぷにっ」音（肉厚粘弾性エンベロープ） */
export function playPuni(pitchScale = 1, volume = 0.22): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getSfxNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const now = a.currentTime
  const p = pitchScale * humanize(0.045)
  const osc = a.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(155 * p, now)
  osc.frequency.exponentialRampToValueAtTime(295 * p, now + 0.036)
  osc.frequency.exponentialRampToValueAtTime(185 * p, now + 0.11)
  osc.frequency.exponentialRampToValueAtTime(215 * p, now + 0.17)

  const env = a.createGain()
  env.gain.setValueAtTime(0.0001, now)
  env.gain.linearRampToValueAtTime(volume, now + 0.008)
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.18)
  osc.connect(env).connect(out)
  osc.start(now)
  osc.stop(now + 0.19)

  const h2 = a.createOscillator()
  h2.type = 'sine'
  h2.frequency.setValueAtTime(310 * p, now)
  h2.frequency.exponentialRampToValueAtTime(520 * p, now + 0.045)
  const e2 = a.createGain()
  e2.gain.setValueAtTime(0.0001, now)
  e2.gain.linearRampToValueAtTime(volume * 0.16, now + 0.006)
  e2.gain.exponentialRampToValueAtTime(0.0001, now + 0.075)
  h2.connect(e2).connect(out)
  h2.start(now)
  h2.stop(now + 0.085)
}

/** 空気が抜けた軟式ゴム球の「ぺこっ…」音 */
export function playPeko(volume = 0.2): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getSfxNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const now = a.currentTime
  const osc = a.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(165 * humanize(0.04), now)
  osc.frequency.exponentialRampToValueAtTime(112, now + 0.11)
  const env = a.createGain()
  env.gain.setValueAtTime(0.0001, now)
  env.gain.linearRampToValueAtTime(volume, now + 0.008)
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.13)
  osc.connect(env).connect(out)
  osc.start(now)
  osc.stop(now + 0.14)

  const puff = a.createBufferSource()
  puff.buffer = getNoiseBuffer(a)
  const bp = a.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(520, now)
  bp.Q.value = 1.4
  const nEnv = a.createGain()
  nEnv.gain.setValueAtTime(0.0001, now)
  nEnv.gain.linearRampToValueAtTime(volume * 0.3, now + 0.01)
  nEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.065)
  puff.connect(bp).connect(nEnv).connect(out)
  puff.start(now)
  puff.stop(now + 0.075)
}

/** 軟式ガットの「パーン！」3層打球音（中空ゴム460-610Hz共鳴＋ガット破裂＋木枠） */
export function playSoftGutPang(pitchScale = 1, volume = 0.28, isNice = false): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getSfxNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const now = a.currentTime
  const p = pitchScale * humanize(0.04)

  // ① 中空ゴム球共鳴（主役）
  const body = a.createOscillator()
  body.type = 'sine'
  body.frequency.setValueAtTime(580 * p, now)
  body.frequency.exponentialRampToValueAtTime(440 * p, now + 0.095)
  const bEnv = a.createGain()
  bEnv.gain.setValueAtTime(0.0001, now)
  bEnv.gain.linearRampToValueAtTime(volume * 0.82, now + 0.002)
  bEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.145)
  body.connect(bEnv).connect(out)
  body.start(now)
  body.stop(now + 0.155)

  // ② ガット弦の破裂スナップ
  const snap = a.createBufferSource()
  snap.buffer = getNoiseBuffer(a)
  const bp = a.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(2150, now)
  bp.Q.value = 2.2
  const lp = a.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 3800
  const sEnv = a.createGain()
  sEnv.gain.setValueAtTime(0.0001, now)
  sEnv.gain.linearRampToValueAtTime(volume * (isNice ? 0.85 : 0.55), now + 0.001)
  sEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.024)
  snap.connect(bp).connect(lp).connect(sEnv).connect(out)
  snap.start(now)
  snap.stop(now + 0.03)

  // ③ 木枠の温もり
  const wood = a.createOscillator()
  wood.type = 'sine'
  wood.frequency.setValueAtTime(235 * p, now)
  wood.frequency.exponentialRampToValueAtTime(145 * p, now + 0.045)
  const wEnv = a.createGain()
  wEnv.gain.setValueAtTime(0.0001, now)
  wEnv.gain.linearRampToValueAtTime(volume * 0.45, now + 0.002)
  wEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.06)
  wood.connect(wEnv).connect(out)
  wood.start(now)
  wood.stop(now + 0.07)

  // スイートスポット開放倍音
  if (isNice) {
    const ring = a.createOscillator()
    ring.type = 'sine'
    ring.frequency.setValueAtTime(1046.5, now)
    const rEnv = a.createGain()
    rEnv.gain.setValueAtTime(0.0001, now)
    rEnv.gain.linearRampToValueAtTime(volume * 0.2, now + 0.005)
    rEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.16)
    ring.connect(rEnv).connect(out)
    ring.start(now)
    ring.stop(now + 0.17)
  }
}

/** オムニコート1バウンド「トンッ！」音（打球「パーン！」と黄金の2拍子対比） */
export function playCourtBounceTon(volume = 0.22): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getSfxNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const now = a.currentTime
  const p = humanize(0.04)
  const body = a.createOscillator()
  body.type = 'sine'
  body.frequency.setValueAtTime(290 * p, now)
  body.frequency.exponentialRampToValueAtTime(190 * p, now + 0.055)
  const env = a.createGain()
  env.gain.setValueAtTime(0.0001, now)
  env.gain.linearRampToValueAtTime(volume, now + 0.002)
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.075)
  body.connect(env).connect(out)
  body.start(now)
  body.stop(now + 0.085)

  const sand = a.createBufferSource()
  sand.buffer = getNoiseBuffer(a)
  const bp = a.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(1050, now)
  bp.Q.value = 1.8
  const nEnv = a.createGain()
  nEnv.gain.setValueAtTime(0.0001, now)
  nEnv.gain.linearRampToValueAtTime(volume * 0.34, now + 0.002)
  nEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.022)
  sand.connect(bp).connect(nEnv).connect(out)
  sand.start(now)
  sand.stop(now + 0.028)
}

/** ネット越えのやさしい風切り「ふわっ」音 */
export function playNetWhoosh(volume = 0.12): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getSfxNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const now = a.currentTime
  const noise = a.createBufferSource()
  noise.buffer = getNoiseBuffer(a)
  const bp = a.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(680, now)
  bp.frequency.exponentialRampToValueAtTime(980, now + 0.07)
  bp.Q.value = 1.4
  const env = a.createGain()
  env.gain.setValueAtTime(0.0001, now)
  env.gain.linearRampToValueAtTime(volume, now + 0.02)
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.08)
  noise.connect(bp).connect(env).connect(out)
  noise.start(now)
  noise.stop(now + 0.09)
}

/** ヘソ針空気入れ「シュポッ！」音（airRatio に応じてピッチが気持ちよく上がる） */
export function playAirPumpShupo(airRatio = 0.8): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getSfxNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const now = a.currentTime
  const clamped = Math.max(0.5, Math.min(1.2, airRatio))
  const noise = a.createBufferSource()
  noise.buffer = getNoiseBuffer(a)
  const bp = a.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(750, now)
  bp.frequency.exponentialRampToValueAtTime(1850, now + 0.06)
  bp.Q.value = 1.8
  const nEnv = a.createGain()
  nEnv.gain.setValueAtTime(0.0001, now)
  nEnv.gain.linearRampToValueAtTime(0.24, now + 0.012)
  nEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.062)
  noise.connect(bp).connect(nEnv).connect(out)
  noise.start(now)
  noise.stop(now + 0.07)

  const pop = a.createOscillator()
  pop.type = 'sine'
  pop.frequency.setValueAtTime(240 + clamped * 170, now + 0.072)
  pop.frequency.exponentialRampToValueAtTime(380 + clamped * 210, now + 0.15)
  const pEnv = a.createGain()
  pEnv.gain.setValueAtTime(0.0001, now + 0.072)
  pEnv.gain.linearRampToValueAtTime(0.18, now + 0.082)
  pEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.165)
  pop.connect(pEnv).connect(out)
  pop.start(now + 0.072)
  pop.stop(now + 0.175)
}

/** ボールがカゴに収まる「コロン♪」音（1〜10まで途切れず上昇） */
export function playBasketKoron(count = 1): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getSfxNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const now = a.currentTime
  const c = Math.max(1, Math.min(10, count))
  const rim = a.createOscillator()
  rim.type = 'sine'
  rim.frequency.setValueAtTime(195, now)
  rim.frequency.exponentialRampToValueAtTime(155, now + 0.055)
  const rEnv = a.createGain()
  rEnv.gain.setValueAtTime(0.0001, now)
  rEnv.gain.linearRampToValueAtTime(0.24, now + 0.003)
  rEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.065)
  rim.connect(rEnv).connect(out)
  rim.start(now)
  rim.stop(now + 0.075)

  const chimeHz = 261.63 * Math.pow(2, (c - 1) / 9)
  const chime = a.createOscillator()
  chime.type = 'sine'
  chime.frequency.setValueAtTime(chimeHz, now + 0.048)
  const cEnv = a.createGain()
  cEnv.gain.setValueAtTime(0.0001, now + 0.048)
  cEnv.gain.linearRampToValueAtTime(0.2, now + 0.054)
  cEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.24)
  chime.connect(cEnv).connect(out)
  chime.start(now + 0.048)
  chime.stop(now + 0.26)
}

/** ターン交代のやさしい木音「コン・ポン♪」 */
export function playTurnChime(): void {
  playKalimba(4, 0.16, 0)
  playKalimba(7, 0.18, 0.09)
}

/** ブザーを使わないエラーレス・ヒント音（木の2連音＋正解ノートをそっと提示） */
export function playGentleHintTone(expectedNoteIndex?: number): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getSfxNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const now = a.currentTime
  for (const [t, hz] of [
    [0, 240],
    [0.08, 210],
  ]) {
    const osc = a.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(hz, now + t)
    const env = a.createGain()
    env.gain.setValueAtTime(0.0001, now + t)
    env.gain.linearRampToValueAtTime(0.14, now + t + 0.005)
    env.gain.exponentialRampToValueAtTime(0.0001, now + t + 0.065)
    osc.connect(env).connect(out)
    osc.start(now + t)
    osc.stop(now + t + 0.075)
  }
  if (expectedNoteIndex != null) {
    window.setTimeout(() => playMarimba(expectedNoteIndex, 0.16), 210)
  }
}

/** 印鑑の「ポンッ！」音（押し込み低音＋離れポップ＋カリンバ） */
export function playStampPon(): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getSfxNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const now = a.currentTime
  const p = humanize(0.04)
  const thud = a.createOscillator()
  thud.type = 'sine'
  thud.frequency.setValueAtTime(145 * p, now)
  thud.frequency.exponentialRampToValueAtTime(82, now + 0.06)
  const env = a.createGain()
  env.gain.setValueAtTime(0.0001, now)
  env.gain.linearRampToValueAtTime(0.28, now + 0.005)
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.075)
  thud.connect(env).connect(out)
  thud.start(now)
  thud.stop(now + 0.085)

  const pop = a.createOscillator()
  pop.type = 'sine'
  pop.frequency.setValueAtTime(250, now + 0.036)
  pop.frequency.exponentialRampToValueAtTime(380, now + 0.065)
  const pEnv = a.createGain()
  pEnv.gain.setValueAtTime(0.0001, now + 0.036)
  pEnv.gain.linearRampToValueAtTime(0.14, now + 0.042)
  pEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.075)
  pop.connect(pEnv).connect(out)
  pop.start(now + 0.036)
  pop.stop(now + 0.085)

  playKalimba(7, 0.22, 0.06)
}

export function playCelebrateChime(): void {
  playKalimba(0, 0.22, 0)
  playKalimba(2, 0.22, 0.08)
  playKalimba(4, 0.22, 0.16)
  playKalimba(7, 0.28, 0.25)
}

export function playLullaby(): void {
  playKalimba(4, 0.18, 0)
  playKalimba(2, 0.18, 0.45)
  playKalimba(1, 0.18, 0.9)
  playKalimba(0, 0.22, 1.38)
}

export function softBuzz(ms = 12): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms)
    }
  } catch {}
}
