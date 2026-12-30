import { useEffect, useRef, useState } from 'react'

/** おやすみタイマー（0＝オフ、5/10/15分）。時間になったらそっと眠り画面へ誘導する */
export function useBedtimeTimer(limitMinutes: 0 | 5 | 10 | 15) {
  const [triggered, setTriggered] = useState(false)
  const startedRef = useRef<number>(Date.now())

  useEffect(() => {
    startedRef.current = Date.now()
    setTriggered(false)
  }, [limitMinutes])

  useEffect(() => {
    if (limitMinutes === 0 || triggered) return
    const ms = limitMinutes * 60_000
    const id = window.setInterval(() => {
      if (Date.now() - startedRef.current >= ms) {
        setTriggered(true)
      }
    }, 5000)
    return () => window.clearInterval(id)
  }, [limitMinutes, triggered])

  const triggerNow = () => setTriggered(true)
  const snoozeFiveMin = () => {
    startedRef.current = Date.now() - Math.max(0, limitMinutes - 5) * 60_000
    setTriggered(false)
  }
  const reset = () => {
    startedRef.current = Date.now()
    setTriggered(false)
  }

  return { triggered, triggerNow, snoozeFiveMin, reset }
}
