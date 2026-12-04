import { useEffect, useRef } from 'react'

// Keeps the device screen awake while `active` is true using the Screen Wake
// Lock API. Mobile browsers drop the lock when the app is backgrounded, so we
// re-request it whenever the page becomes visible again.
export function useWakeLock(active: boolean) {
  const sentinelRef = useRef<WakeLockSentinel | null>(null)

  useEffect(() => {
    if (!active) return

    let cancelled = false

    const release = () => {
      if (sentinelRef.current) {
        sentinelRef.current.release().catch(() => {})
        sentinelRef.current = null
      }
    }

    const request = async () => {
      if (!('wakeLock' in navigator) || sentinelRef.current) return
      try {
        const sentinel = await navigator.wakeLock.request('screen')
        if (cancelled) {
          sentinel.release().catch(() => {})
          return
        }
        sentinelRef.current = sentinel
        sentinel.addEventListener('release', () => {
          if (sentinelRef.current === sentinel) sentinelRef.current = null
        })
      } catch {
        // Wake lock unavailable (permissions, power saver, or insecure context)
      }
    }

    void request()

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') void request()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisibilityChange)
      release()
    }
  }, [active])
}
