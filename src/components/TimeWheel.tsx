import { useEffect, useLayoutEffect, useRef } from 'react'
import { useTimer } from '../context/TimerContext'
import './TimeWheel.css'

const ITEM_WIDTH = 80
const ITEM_MARGIN = 5
const ITEM_PITCH = ITEM_WIDTH + ITEM_MARGIN * 2 // 90

interface TimeOption {
  value: number
  display: string
  minutes: number
  seconds: number
}

// Generate time options from 30 seconds to 60 minutes
function generateTimeOptions(): TimeOption[] {
  const options: TimeOption[] = []
  for (let minutes = 0; minutes <= 60; minutes++) {
    for (let seconds = 0; seconds < 60; seconds += 30) {
      if (minutes === 0 && seconds === 0) continue // Skip 0:00
      if (minutes === 60 && seconds > 0) continue // Skip over 60 minutes

      const totalSeconds = minutes * 60 + seconds
      const displayText =
        minutes > 0 ? `${minutes}m ${seconds > 0 ? `${seconds}s` : ''}`.trim() : `${seconds}s`

      options.push({ value: totalSeconds, display: displayText, minutes, seconds })
    }
  }

  // Ensure exact minute marks are included (like 5m = 300s)
  for (let minutes = 1; minutes <= 60; minutes++) {
    const totalSeconds = minutes * 60
    if (!options.find((option) => option.value === totalSeconds)) {
      options.push({ value: totalSeconds, display: `${minutes}m`, minutes, seconds: 0 })
    }
  }

  options.sort((a, b) => a.value - b.value)
  return options
}

const TIME_OPTIONS = generateTimeOptions()

export default function TimeWheel() {
  const { state, dispatch } = useTimer()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const debounceTimeoutRef = useRef<number | null>(null)
  // Set only by real user scrolling (touch drag / wheel) so that snap
  // selection ignores programmatic and focus-induced scrolls
  const interactedRef = useRef(false)

  const handleTimeSelect = (option: TimeOption) => {
    if (state.isRunning) {
      dispatch({ type: 'ADJUST_DURATION', payload: option.value })
    } else {
      dispatch({ type: 'SET_DURATION', payload: option.value })
    }
  }

  // Initial scroll position — center the current duration
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const initialIndex = TIME_OPTIONS.findIndex((option) => option.value === state.settings.duration)
    if (initialIndex >= 0) {
      scroller.scrollLeft = initialIndex * ITEM_PITCH
    } else {
      // Persisted duration not in the list (corrupt storage) — normalize to the first option
      scroller.scrollLeft = 0
      dispatch({ type: 'SET_DURATION', payload: TIME_OPTIONS[0].value })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Apply selection when scrolling settles (scrollend or debounced scroll fallback)
  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return

    const applySelection = () => {
      if (!interactedRef.current) return
      interactedRef.current = false
      const index = Math.max(
        0,
        Math.min(TIME_OPTIONS.length - 1, Math.round(scroller.scrollLeft / ITEM_PITCH)),
      )
      const option = TIME_OPTIONS[index]
      // Guard: a late scrollend after the initial programmatic scroll must not
      // dispatch SET_DURATION (which would reset an already-running timer)
      if (option.value !== state.settings.duration) {
        handleTimeSelect(option)
      }
    }

    // Desktop mouse wheels only scroll vertically — translate to horizontal.
    // Native horizontal wheel/trackpad input passes through untouched.
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        event.preventDefault()
        interactedRef.current = true
        const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY
        scroller.scrollLeft += delta
      } else if (event.deltaX !== 0) {
        interactedRef.current = true
      }
    }

    // Touch drags: the browser takes over the pan (touch-action: pan-x) and
    // fires pointercancel — the signal that the user is really scrolling.
    const onPointerCancel = () => {
      interactedRef.current = true
    }

    let cleanup = () => {}
    if ('onscrollend' in window) {
      scroller.addEventListener('scrollend', applySelection)
      cleanup = () => scroller.removeEventListener('scrollend', applySelection)
    } else {
      const debounced = () => {
        if (debounceTimeoutRef.current !== null) window.clearTimeout(debounceTimeoutRef.current)
        debounceTimeoutRef.current = window.setTimeout(applySelection, 150)
      }
      scroller.addEventListener('scroll', debounced)
      cleanup = () => {
        scroller.removeEventListener('scroll', debounced)
        if (debounceTimeoutRef.current !== null) window.clearTimeout(debounceTimeoutRef.current)
      }
    }
    scroller.addEventListener('wheel', onWheel, { passive: false })
    scroller.addEventListener('pointercancel', onPointerCancel)
    return () => {
      cleanup()
      scroller.removeEventListener('wheel', onWheel)
      scroller.removeEventListener('pointercancel', onPointerCancel)
    }
    // state.settings.duration read at event time — include so the guard sees fresh values
  }, [state.settings.duration, state.isRunning])

  return (
    <div className="time-wheel">
      <div className="time-wheel__scroller" ref={scrollerRef}>
        {TIME_OPTIONS.map((option) => (
          <button
            type="button"
            key={option.value}
            className={`time-wheel__item${
              state.settings.duration === option.value ? ' time-wheel__item--selected' : ''
            }`}
            onClick={() => handleTimeSelect(option)}
          >
            {option.display}
          </button>
        ))}
      </div>
    </div>
  )
}
