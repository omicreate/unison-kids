import type { SoundMode } from '../audio/toyAudio'

export type ToyId = 'otodama' | 'kago' | 'manekko' | 'oyako'
export type PlaySpeed = 'slow' | 'normal' | 'fast'

export const PLAY_SPEED_ORDER: PlaySpeed[] = ['slow', 'normal', 'fast']
export const PLAY_SPEED_LABELS: Record<PlaySpeed, string> = {
  slow: 'ゆっくり',
  normal: 'ふつう',
  fast: 'はやい',
}

export function nextPlaySpeed(cur: PlaySpeed): PlaySpeed {
  return PLAY_SPEED_ORDER[(PLAY_SPEED_ORDER.indexOf(cur) + 1) % PLAY_SPEED_ORDER.length]
}

export type StampId =
  | 'welcome_ball'
  | 'otodama_touch'
  | 'otodama_pump'
  | 'kago_first'
  | 'kago_five'
  | 'kago_ten'
  | 'manekko_r1'
  | 'manekko_clear'
  | 'oyako_first'
  | 'oyako_five'
  | 'oyako_ten'
  | 'bedtime_sleep'

export interface StampDef {
  id: StampId
  label: string
  hint: string
  howTo: string
  color: string
}

export const STAMP_DEFS: StampDef[] = [
  { id: 'welcome_ball', label: 'はじめまして', hint: 'えほんを ひらいたよ', howTo: 'えほんを ひらいてみよう', color: '#8AB99B' },
  { id: 'otodama_touch', label: 'ぷにぷに めいじん', hint: 'おとだまを たくさん さわったよ', howTo: 'おとだまを たくさん さわってみよう', color: '#F49B92' },
  { id: 'otodama_pump', label: 'くうき ぽんぽん', hint: 'くうきいれで ボールを ぷっくり させたよ', howTo: 'くうきいれを ぽんぽん おしてみよう', color: '#FAD860' },
  { id: 'kago_first', label: 'かごに いっこ', hint: 'はじめて かごに はいったよ', howTo: 'かごぽんで ボールを いれてみよう', color: '#84C7D0' },
  { id: 'kago_five', label: 'ごこ ぴったり', hint: 'かごぽんで 5こ そろえたよ', howTo: 'かごぽんで 5こ あつめてみよう', color: '#FAD860' },
  { id: 'kago_ten', label: 'おかたづけ はかせ', hint: 'かごぽんで 10こ あつめたよ', howTo: 'かごぽんで 10こ ぜんぶ あつめてみよう', color: '#8AB99B' },
  { id: 'manekko_r1', label: 'みみが ぴんっ', hint: 'おとまねで おなじ おとを かえしたよ', howTo: 'おとまねラリーで おなじ おとを かえしてみよう', color: '#84C7D0' },
  { id: 'manekko_clear', label: 'おとまね めいじん', hint: 'おとまねラリーを クリアしたよ', howTo: 'おとまねラリーを クリアしてみよう', color: '#F49B92' },
  { id: 'oyako_first', label: 'ラリー デビュー', hint: 'ぽんぽんラリーで うちかえしたよ', howTo: 'ぽんぽんラリーで うちかえしてみよう', color: '#EADBC8' },
  { id: 'oyako_five', label: 'なかよし ごかい', hint: 'いっしょに 5かい つづいたよ', howTo: 'いっしょに 5かい つづけてみよう', color: '#FAD860' },
  { id: 'oyako_ten', label: 'ぴったんこ じゅっかい', hint: 'いっしょに 10かい つづいたよ', howTo: 'いっしょに 10かい つづけてみよう', color: '#F49B92' },
  { id: 'bedtime_sleep', label: 'おやすみ じょうず', hint: 'おふとんを かけて おやすみしたよ', howTo: 'おやすみ画面で おふとんを かけてあげよう', color: '#6E7FA8' },
]

export interface MilestoneEntry {
  id: string
  title: string
  firstDate: string
}

export interface KidsProgress {
  soundMode: SoundMode
  playSpeed: PlaySpeed
  bedtimeMinutes: 0 | 5 | 10 | 15
  stamps: StampId[]
  milestones: MilestoneEntry[]
  playCounts: Record<ToyId, number>
}

const STORAGE_KEY = 'unison-kids-v1'

export function todayStamp(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function defaultProgress(): KidsProgress {
  return {
    soundMode: 'voice_and_sound',
    playSpeed: 'slow',
    bedtimeMinutes: 10,
    stamps: ['welcome_ball'],
    milestones: [],
    playCounts: { otodama: 0, kago: 0, manekko: 0, oyako: 0 },
  }
}

export function loadProgress(): KidsProgress {
  if (typeof localStorage === 'undefined') return defaultProgress()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultProgress()
    const parsed = JSON.parse(raw) as Partial<KidsProgress>
    const base = defaultProgress()
    return {
      soundMode: parsed.soundMode === 'sound_only' || parsed.soundMode === 'silent' ? parsed.soundMode : 'voice_and_sound',
      playSpeed: parsed.playSpeed === 'normal' || parsed.playSpeed === 'fast' ? parsed.playSpeed : 'slow',
      bedtimeMinutes:
        parsed.bedtimeMinutes === 0 || parsed.bedtimeMinutes === 5 || parsed.bedtimeMinutes === 10 || parsed.bedtimeMinutes === 15
          ? parsed.bedtimeMinutes
          : 10,
      stamps: Array.isArray(parsed.stamps) ? [...new Set(['welcome_ball', ...parsed.stamps])] as StampId[] : ['welcome_ball'],
      milestones: Array.isArray(parsed.milestones) ? parsed.milestones : [],
      playCounts: {
        otodama: Number(parsed.playCounts?.otodama ?? 0),
        kago: Number(parsed.playCounts?.kago ?? 0),
        manekko: Number(parsed.playCounts?.manekko ?? 0),
        oyako: Number(parsed.playCounts?.oyako ?? 0),
      },
    }
  } catch {
    return defaultProgress()
  }
}

export function saveProgress(p: KidsProgress): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p))
  } catch {}
}

export function unlockStamp(p: KidsProgress, id: StampId): { next: KidsProgress; added: boolean } {
  if (p.stamps.includes(id)) return { next: p, added: false }
  return { next: { ...p, stamps: [...p.stamps, id] }, added: true }
}

export function recordMilestone(p: KidsProgress, id: string, title: string, date = todayStamp()): KidsProgress {
  if (p.milestones.some((m) => m.id === id)) return p
  return { ...p, milestones: [{ id, title, firstDate: date }, ...p.milestones] }
}

export function bumpPlayCount(p: KidsProgress, toy: ToyId): KidsProgress {
  return { ...p, playCounts: { ...p.playCounts, [toy]: (p.playCounts[toy] ?? 0) + 1 } }
}
