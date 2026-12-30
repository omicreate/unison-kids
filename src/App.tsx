import { useCallback, useEffect, useState } from 'react'
import { setAudioMode, unlockToyAudio } from './audio/toyAudio'
import type { SoundMode } from './audio/toyAudio'
import { playVoice, preloadVoiceIndex, stopVoice } from './audio/voice'
import {
  bumpPlayCount,
  defaultProgress,
  loadProgress,
  nextPlaySpeed,
  recordMilestone,
  saveProgress,
  unlockStamp,
} from './core/storage'
import type { KidsProgress, PlaySpeed, StampId, ToyId } from './core/storage'
import { useBedtimeTimer } from './core/useBedtime'
import { BedtimeOverlay } from './shell/BedtimeOverlay'
import { ParentsModal } from './shell/ParentsModal'
import { Shelf } from './shell/Shelf'
import { StampBook } from './shell/StampBook'
import { KagoToy } from './toys/kago/KagoToy'
import { ManekkoToy } from './toys/manekko/ManekkoToy'
import { OtodamaToy } from './toys/otodama/OtodamaToy'
import { OyakoToy } from './toys/oyako/OyakoToy'
import { ParentGate } from './ui/ParentGate'

type RouteView = 'shelf' | 'stamps' | ToyId

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function App() {
  const [progress, setProgress] = useState<KidsProgress>(loadProgress)
  const [view, setView] = useState<RouteView>('shelf')
  const [showGate, setShowGate] = useState(false)
  const [showParents, setShowParents] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)

  const bedtime = useBedtimeTimer(progress.bedtimeMinutes)

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
    }
    const onInstalled = () => setInstallPrompt(null)
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const handleInstallPwa = useCallback(async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    try {
      await installPrompt.userChoice
    } finally {
      setInstallPrompt(null)
    }
  }, [installPrompt])

  useEffect(() => {
    setAudioMode(progress.soundMode)
    saveProgress(progress)
  }, [progress])

  useEffect(() => {
    preloadVoiceIndex()
  }, [])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2200)
  }, [])

  const handleUnlockStamp = useCallback(
    (id: StampId) => {
      setProgress((prev) => {
        const res = unlockStamp(prev, id)
        if (res.added) {
          playVoice('stampNew', { queueIfBusy: true })
          showToast('あたらしい スタンプが ふえたよ！')
        }
        return res.next
      })
    },
    [showToast],
  )

  const handleMilestone = useCallback((id: string, title: string) => {
    setProgress((prev) => recordMilestone(prev, id, title))
  }, [])

  const openToy = (toy: ToyId) => {
    unlockToyAudio()
    stopVoice()
    setProgress((prev) => bumpPlayCount(prev, toy))
    setView(toy)
  }

  const backToShelf = useCallback(() => {
    stopVoice()
    setView('shelf')
  }, [])

  const cycleSound = () => {
    unlockToyAudio()
    const order: SoundMode[] = ['voice_and_sound', 'sound_only', 'silent']
    setProgress((prev) => {
      const next = order[(order.indexOf(prev.soundMode) + 1) % order.length]
      return { ...prev, soundMode: next }
    })
  }

  const handleChangeSpeed = useCallback((playSpeed: PlaySpeed) => {
    setProgress((prev) => ({ ...prev, playSpeed }))
  }, [])

  const cycleSpeed = useCallback(() => {
    unlockToyAudio()
    setProgress((prev) => ({ ...prev, playSpeed: nextPlaySpeed(prev.playSpeed) }))
  }, [])

  const handleBedtimeTucked = () => {
    handleUnlockStamp('bedtime_sleep')
    handleMilestone('bedtime_sleep', 'おふとんを かけて おやすみした日')
  }

  return (
    <div className="app-root">
      {view === 'shelf' && (
        <Shelf
          unlockedStamps={progress.stamps}
          soundMode={progress.soundMode}
          playSpeed={progress.playSpeed}
          onOpenToy={openToy}
          onOpenStamps={() => {
            unlockToyAudio()
            setView('stamps')
          }}
          onOpenParents={() => setShowGate(true)}
          onCycleSound={cycleSound}
          onChangeSpeed={handleChangeSpeed}
        />
      )}
      {view === 'otodama' && (
        <OtodamaToy
          speed={progress.playSpeed}
          onCycleSpeed={cycleSpeed}
          onExit={backToShelf}
          onUnlockStamp={handleUnlockStamp}
          onMilestone={handleMilestone}
        />
      )}
      {view === 'kago' && (
        <KagoToy
          speed={progress.playSpeed}
          onCycleSpeed={cycleSpeed}
          onExit={backToShelf}
          onUnlockStamp={handleUnlockStamp}
          onMilestone={handleMilestone}
        />
      )}
      {view === 'manekko' && (
        <ManekkoToy
          speed={progress.playSpeed}
          onCycleSpeed={cycleSpeed}
          onExit={backToShelf}
          onUnlockStamp={handleUnlockStamp}
          onMilestone={handleMilestone}
        />
      )}
      {view === 'oyako' && (
        <OyakoToy
          speed={progress.playSpeed}
          onCycleSpeed={cycleSpeed}
          onExit={backToShelf}
          onUnlockStamp={handleUnlockStamp}
          onMilestone={handleMilestone}
        />
      )}
      {view === 'stamps' && <StampBook unlocked={progress.stamps} onBack={backToShelf} />}

      {toast && (
        <div
          role="status"
          style={{
            position: 'fixed',
            top: 'calc(64px + env(safe-area-inset-top, 0px))',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 70,
            background: '#FFFDF8',
            border: '2.5px solid #FAD860',
            borderRadius: '999px',
            padding: '8px 18px',
            fontSize: '14px',
            fontWeight: 900,
            color: '#2E2A27',
            boxShadow: '0 8px 20px rgba(46,42,39,0.16)',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          {toast}
        </div>
      )}

      {showGate && (
        <ParentGate
          onPass={() => {
            setShowGate(false)
            setShowParents(true)
          }}
          onCancel={() => setShowGate(false)}
        />
      )}

      {showParents && (
        <ParentsModal
          progress={progress}
          canInstallPwa={Boolean(installPrompt)}
          onInstallPwa={handleInstallPwa}
          onClose={() => setShowParents(false)}
          onChangeSound={(soundMode) => setProgress((p) => ({ ...p, soundMode }))}
          onChangeSpeed={handleChangeSpeed}
          onChangeBedtime={(bedtimeMinutes) => setProgress((p) => ({ ...p, bedtimeMinutes }))}
          onPreviewBedtime={() => {
            setShowParents(false)
            bedtime.triggerNow()
          }}
          onReset={() => {
            setProgress(defaultProgress())
            bedtime.reset()
            showToast('きろくを リセットしました')
          }}
        />
      )}

      {bedtime.triggered && (
        <BedtimeOverlay
          onTucked={handleBedtimeTucked}
          onExtendFiveMin={() => bedtime.snoozeFiveMin()}
        />
      )}
    </div>
  )
}
