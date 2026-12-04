import { useEffect, useRef } from 'react'
import { useTimer } from '../context/TimerContext'
import type { SoundFileKey } from '../types'

const SOUND_FILES: Record<SoundFileKey, string> = {
  'tibetan-bowl-small-soft': `${import.meta.env.BASE_URL}assets/tibetan-bowl-small-soft-hit.mp3`,
  'siren-alarm': `${import.meta.env.BASE_URL}assets/siren-alarm.mp3`,
}

export function useTimerEngine() {
  const { state, dispatch } = useTimer()
  const anchorRef = useRef<number | null>(null)
  const elapsedAtAnchorRef = useRef(0)
  const hasBeenResetRef = useRef(false)
  const completionFiredRef = useRef(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const unlockedAudioRef = useRef<HTMLAudioElement | null>(null)

  // Anchor a new timing segment whenever the timer starts; drop it when it stops.
  useEffect(() => {
    if (state.isRunning) {
      anchorRef.current = performance.now()
      elapsedAtAnchorRef.current = state.elapsedTime
      hasBeenResetRef.current = false
      completionFiredRef.current = false
    } else {
      anchorRef.current = null
    }
  }, [state.isRunning])

  const playCompletionSound = () => {
    if (!state.settings.soundEnabled) return
    const audio = audioRef.current
    if (!audio) return
    try {
      audio.currentTime = 0
      void audio.play().catch(() => {})
    } catch {
      // ignore playback errors
    }
  }

  // iOS only allows programmatic playback once the element has been started
  // from a user gesture. Prime it silently on the next tap so the completion
  // sound can play later without a gesture.
  const unlockAudio = () => {
    const audio = audioRef.current
    if (!audio || unlockedAudioRef.current === audio) return
    unlockedAudioRef.current = audio
    try {
      audio.muted = true
      const promise = audio.play()
      if (promise !== undefined) {
        promise
          .then(() => {
            audio.pause()
            audio.currentTime = 0
            audio.muted = false
          })
          .catch(() => {
            audio.muted = false
          })
      } else {
        audio.pause()
        audio.currentTime = 0
        audio.muted = false
      }
    } catch {
      audio.muted = false
    }
  }

  useEffect(() => {
    const onGesture = () => unlockAudio()
    window.addEventListener('pointerdown', onGesture)
    window.addEventListener('touchstart', onGesture)
    window.addEventListener('keydown', onGesture)
    return () => {
      window.removeEventListener('pointerdown', onGesture)
      window.removeEventListener('touchstart', onGesture)
      window.removeEventListener('keydown', onGesture)
    }
    // unlockAudio reads refs only — stable across renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // rAF loop — elapsed derives from performance.now(), so no drift and no
  // per-tick effect recreation. rAF pauses in background tabs; on return the
  // first frame computes true wall-clock elapsed.
  useEffect(() => {
    if (!state.isRunning) return
    let rafId = 0
    let lastUiUpdate = 0
    let lastWholeSecond = -1

    const tick = (now: number) => {
      const anchor = anchorRef.current
      if (anchor === null) {
        rafId = requestAnimationFrame(tick)
        return
      }
      const elapsed = elapsedAtAnchorRef.current + (now - anchor) / 1000

      if (elapsed >= state.settings.duration) {
        dispatch({ type: 'UPDATE_ELAPSED', payload: state.settings.duration })
        dispatch({ type: 'PAUSE_TIMER' })
        if (!hasBeenResetRef.current && !completionFiredRef.current) {
          completionFiredRef.current = true
          playCompletionSound()
        }
        return
      }

      if (state.settings.timerAnimation === 'smooth') {
        if (now - lastUiUpdate >= 10) {
          lastUiUpdate = now
          dispatch({ type: 'UPDATE_ELAPSED', payload: elapsed })
        }
      } else {
        const whole = Math.floor(elapsed)
        if (whole !== lastWholeSecond) {
          lastWholeSecond = whole
          dispatch({ type: 'UPDATE_ELAPSED', payload: whole })
        }
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
    // state.elapsedTime deliberately not a dependency — the loop reads refs, not render state
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isRunning, state.settings.duration, state.settings.timerAnimation])

  // Load the selected sound file
  useEffect(() => {
    const audio = new Audio(SOUND_FILES[state.settings.soundFile])
    audio.preload = 'auto'
    audioRef.current = audio
    unlockedAudioRef.current = null
    return () => {
      audio.pause()
      audioRef.current = null
    }
  }, [state.settings.soundFile])

  const stopSound = () => {
    hasBeenResetRef.current = true
    const audio = audioRef.current
    if (audio) {
      try {
        audio.pause()
        audio.currentTime = 0
      } catch {
        // ignore
      }
    }
  }

  return { stopSound }
}
