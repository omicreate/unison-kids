// リビングで耳が疲れない WebAudio 音響エンジン（マリンバ・カリンバ・中空ゴム・ガット打球・空気入れ・カゴ・印鑑）
// DynamicsCompressor リミッター経由でマルチタッチ連打でも音割れゼロ。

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
let masterGain: GainNode | null = null
let limiter: DynamicsCompressorNode | null = null
let currentMode: SoundMode = 'voice_and_sound'

export function setAudioMode(mode: SoundMode): void {
  currentMode = mode
  if (masterGain && ctx) {
    masterGain.gain.setTargetAtTime(mode === 'silent' ? 0 : 0.85, ctx.currentTime, 0.03)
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
      masterGain = ctx.createGain()
      masterGain.gain.value = currentMode === 'silent' ? 0 : 0.85
      masterGain.connect(limiter)
      limiter.connect(ctx.destination)
    } catch {
      return null
    }
  }
  return ctx
}

export function getMasterNode(): GainNode | null {
  getAudioContext()
  return masterGain
}

export function unlockToyAudio(): void {
  const a = getAudioContext()
  if (a && a.state === 'suspended') {
    a.resume().catch(() => {})
  }
}

export function setDucking(duck: boolean): void {
  if (!masterGain || !ctx || currentMode === 'silent') return
  masterGain.gain.setTargetAtTime(duck ? 0.52 : 0.85, ctx.currentTime, 0.06)
}

/** やわらかい木琴（マリンバ）の単音 */
export function playMarimba(noteIndex: number, volume = 0.32): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getMasterNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const now = a.currentTime
  const freq = SCALE_NOTES[((noteIndex % SCALE_NOTES.length) + SCALE_NOTES.length) % SCALE_NOTES.length].hz

  const osc1 = a.createOscillator()
  osc1.type = 'sine'
  osc1.frequency.setValueAtTime(freq, now)
  const osc2 = a.createOscillator()
  osc2.type = 'triangle'
  osc2.frequency.setValueAtTime(freq * 4, now)

  const env1 = a.createGain()
  env1.gain.setValueAtTime(0.0001, now)
  env1.gain.linearRampToValueAtTime(volume, now + 0.008)
  env1.gain.exponentialRampToValueAtTime(0.0001, now + 0.42)

  const env2 = a.createGain()
  env2.gain.setValueAtTime(0.0001, now)
  env2.gain.linearRampToValueAtTime(volume * 0.2, now + 0.004)
  env2.gain.exponentialRampToValueAtTime(0.0001, now + 0.065)

  osc1.connect(env1).connect(out)
  osc2.connect(env2).connect(out)
  osc1.start(now)
  osc2.start(now)
  osc1.stop(now + 0.46)
  osc2.stop(now + 0.08)
}

/** 澄んだカリンバ（スタンプ・星・子守歌） */
export function playKalimba(noteIndex: number, volume = 0.25, delaySec = 0): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getMasterNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const start = a.currentTime + delaySec
  const baseHz = SCALE_NOTES[((noteIndex % SCALE_NOTES.length) + SCALE_NOTES.length) % SCALE_NOTES.length].hz
  const osc = a.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(baseHz * 2, start)
  const harmonic = a.createOscillator()
  harmonic.type = 'sine'
  harmonic.frequency.setValueAtTime(baseHz * 3, start)

  const env = a.createGain()
  env.gain.setValueAtTime(0.0001, start)
  env.gain.linearRampToValueAtTime(volume, start + 0.006)
  env.gain.exponentialRampToValueAtTime(0.0001, start + 0.72)

  const hEnv = a.createGain()
  hEnv.gain.setValueAtTime(0.0001, start)
  hEnv.gain.linearRampToValueAtTime(volume * 0.14, start + 0.005)
  hEnv.gain.exponentialRampToValueAtTime(0.0001, start + 0.2)

  osc.connect(env).connect(out)
  harmonic.connect(hEnv).connect(out)
  osc.start(start)
  harmonic.start(start)
  osc.stop(start + 0.76)
  harmonic.stop(start + 0.24)
}

/** 中空ソフトテニスゴムボールの「ぽよん／ぷにっ」音 */
export function playPuni(pitchScale = 1, volume = 0.22): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getMasterNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const now = a.currentTime
  const osc = a.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(175 * pitchScale, now)
  osc.frequency.exponentialRampToValueAtTime(320 * pitchScale, now + 0.045)
  osc.frequency.exponentialRampToValueAtTime(220 * pitchScale, now + 0.12)

  const env = a.createGain()
  env.gain.setValueAtTime(0.0001, now)
  env.gain.linearRampToValueAtTime(volume, now + 0.01)
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)

  osc.connect(env).connect(out)
  osc.start(now)
  osc.stop(now + 0.16)
}

/** 軟式ガットの「パーン！」打球音（中空ゴムの胴鳴り＋ガット弦響き） */
export function playSoftGutPang(pitchScale = 1, volume = 0.28): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getMasterNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const now = a.currentTime
  // 胴鳴り（中空ゴム）
  const body = a.createOscillator()
  body.type = 'sine'
  body.frequency.setValueAtTime(225 * pitchScale, now)
  body.frequency.exponentialRampToValueAtTime(135 * pitchScale, now + 0.085)
  const bEnv = a.createGain()
  bEnv.gain.setValueAtTime(0.0001, now)
  bEnv.gain.linearRampToValueAtTime(volume, now + 0.005)
  bEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.1)
  body.connect(bEnv).connect(out)
  body.start(now)
  body.stop(now + 0.11)

  // ガット弦の澄んだ「パーン」倍音
  const gut = a.createOscillator()
  gut.type = 'triangle'
  gut.frequency.setValueAtTime(510 * pitchScale, now)
  gut.frequency.exponentialRampToValueAtTime(420 * pitchScale, now + 0.11)
  const gEnv = a.createGain()
  gEnv.gain.setValueAtTime(0.0001, now)
  gEnv.gain.linearRampToValueAtTime(volume * 0.42, now + 0.004)
  gEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.13)
  gut.connect(gEnv).connect(out)
  gut.start(now)
  gut.stop(now + 0.14)
}

/** ヘソ針空気入れの「シュポッ！」音 */
export function playAirPumpShupo(step = 1): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getMasterNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const now = a.currentTime
  const bufSize = Math.floor(a.sampleRate * 0.075)
  const noiseBuf = a.createBuffer(1, bufSize, a.sampleRate)
  const data = noiseBuf.getChannelData(0)
  for (let i = 0; i < bufSize; i += 1) data[i] = Math.random() * 2 - 1

  const noise = a.createBufferSource()
  noise.buffer = noiseBuf
  const filter = a.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(900, now)
  filter.frequency.exponentialRampToValueAtTime(1700, now + 0.065)
  filter.Q.value = 1.6

  const nEnv = a.createGain()
  nEnv.gain.setValueAtTime(0.0001, now)
  nEnv.gain.linearRampToValueAtTime(0.24, now + 0.014)
  nEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.075)
  noise.connect(filter).connect(nEnv).connect(out)
  noise.start(now)

  // ぽこっというゴム球の膨らみ音
  const pop = a.createOscillator()
  pop.type = 'sine'
  pop.frequency.setValueAtTime(220 + step * 36, now + 0.04)
  pop.frequency.exponentialRampToValueAtTime(360 + step * 40, now + 0.11)
  const pEnv = a.createGain()
  pEnv.gain.setValueAtTime(0.0001, now + 0.04)
  pEnv.gain.linearRampToValueAtTime(0.18, now + 0.05)
  pEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.13)
  pop.connect(pEnv).connect(out)
  pop.start(now + 0.04)
  pop.stop(now + 0.14)
}

/** ボールがキャスター付きカゴに収まる「コロン！」音 */
export function playBasketKoron(count = 1): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getMasterNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const now = a.currentTime
  const taps = [
    { t: 0, hz: 320, v: 0.24 },
    { t: 0.048, hz: 420 + (count % 6) * 20, v: 0.18 },
  ]
  for (const tap of taps) {
    const osc = a.createOscillator()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(tap.hz, now + tap.t)
    const env = a.createGain()
    env.gain.setValueAtTime(0.0001, now + tap.t)
    env.gain.linearRampToValueAtTime(tap.v, now + tap.t + 0.004)
    env.gain.exponentialRampToValueAtTime(0.0001, now + tap.t + 0.075)
    osc.connect(env).connect(out)
    osc.start(now + tap.t)
    osc.stop(now + tap.t + 0.085)
  }
}

/** 印鑑の「ポンッ！」音 */
export function playStampPon(): void {
  if (currentMode === 'silent') return
  const a = getAudioContext()
  const out = getMasterNode()
  if (!a || !out) return
  if (a.state === 'suspended') a.resume().catch(() => {})

  const now = a.currentTime
  const thud = a.createOscillator()
  thud.type = 'sine'
  thud.frequency.setValueAtTime(145, now)
  thud.frequency.exponentialRampToValueAtTime(82, now + 0.06)
  const env = a.createGain()
  env.gain.setValueAtTime(0.0001, now)
  env.gain.linearRampToValueAtTime(0.28, now + 0.006)
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.075)
  thud.connect(env).connect(out)
  thud.start(now)
  thud.stop(now + 0.085)
  playKalimba(7, 0.22, 0.04)
}

export function playCelebrateChime(): void {
  playKalimba(0, 0.22, 0)
  playKalimba(2, 0.22, 0.08)
  playKalimba(4, 0.22, 0.16)
  playKalimba(7, 0.28, 0.25)
}

export function playLullaby(): void {
  playKalimba(4, 0.2, 0)
  playKalimba(2, 0.2, 0.38)
  playKalimba(0, 0.24, 0.82)
}

export function softBuzz(ms = 12): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms)
    }
  } catch {}
}
