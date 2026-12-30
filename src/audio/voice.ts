// 事前収録の絵本風ボイスのみ再生（ボイス専用バスで自己ダッキング回避＋キュー待ちでお祝いボイス保護）
import { getAudioContext, getAudioMode, getVoiceNode, setDucking } from './toyAudio'
import { voiceKey } from './voiceKey'
import type { VoicePhraseKey } from './voiceLines'

const BASE = `${import.meta.env.BASE_URL}voice/`
let available: Set<string> | null = null
const buffers = new Map<string, Promise<AudioBuffer | null>>()
let activeSource: AudioBufferSourceNode | null = null
let queuedKey: VoicePhraseKey | null = null
let queueTimer: number | null = null
let seqToken = 0

export async function preloadVoiceIndex(): Promise<void> {
  try {
    const res = await fetch(`${BASE}index.json`)
    if (!res.ok) return
    const list = (await res.json()) as string[]
    available = new Set(list)
  } catch {
    available = null
  }
}

function loadBuffer(fileKey: string): Promise<AudioBuffer | null> {
  let cached = buffers.get(fileKey)
  if (!cached) {
    cached = (async () => {
      const a = getAudioContext()
      if (!a) return null
      try {
        const res = await fetch(`${BASE}${fileKey}.mp3`)
        if (!res.ok) return null
        return await a.decodeAudioData(await res.arrayBuffer())
      } catch {
        return null
      }
    })()
    buffers.set(fileKey, cached)
  }
  return cached
}

export function stopVoice(): void {
  seqToken += 1
  queuedKey = null
  if (queueTimer != null) {
    window.clearTimeout(queueTimer)
    queueTimer = null
  }
  if (activeSource) {
    try {
      activeSource.stop()
    } catch {}
    activeSource = null
  }
  setDucking(false)
}

export function playVoice(key: VoicePhraseKey, opts?: { queueIfBusy?: boolean }): void {
  if (getAudioMode() !== 'voice_and_sound') return
  const fileKey = voiceKey(key)
  if (available && !available.has(fileKey)) return

  if (opts?.queueIfBusy && activeSource) {
    queuedKey = key
    return
  }

  stopVoice()
  const myToken = seqToken
  const a = getAudioContext()
  const out = getVoiceNode()
  if (!a || !out) return

  loadBuffer(fileKey).then((buf) => {
    if (!buf || myToken !== seqToken || getAudioMode() !== 'voice_and_sound') return
    if (a.state === 'suspended') a.resume().catch(() => {})
    const src = a.createBufferSource()
    src.buffer = buf
    src.connect(out)
    setDucking(true)
    src.onended = () => {
      if (myToken === seqToken) {
        activeSource = null
        setDucking(false)
        if (queuedKey) {
          const next = queuedKey
          queuedKey = null
          queueTimer = window.setTimeout(() => {
            queueTimer = null
            playVoice(next)
          }, 280)
        }
      }
    }
    activeSource = src
    try {
      src.start()
    } catch {
      activeSource = null
      setDucking(false)
    }
  })
}
