import { createContext, useContext, useEffect, useReducer } from 'react'
import type { Dispatch, ReactNode } from 'react'
import type { TimerAction, TimerSettings, TimerState } from '../types'

const STORAGE_KEY = 'circle-timer.settings'

const DEFAULT_SETTINGS: TimerSettings = {
  duration: 300, // 5 minutes default
  soundEnabled: true,
  soundFile: 'tibetan-bowl-small-soft',
  showDigitalReadout: false,
  circleColor: '#4A90E2', // Blue circle
  negativeSpaceColor: '#F39C12', // Orange timer erase
  backgroundColor: '#F39C12', // Orange background
  timerAnimation: 'smooth',
}

function timerReducer(state: TimerState, action: TimerAction): TimerState {
  switch (action.type) {
    case 'SET_DURATION':
      return {
        ...state,
        settings: { ...state.settings, duration: action.payload },
        elapsedTime: 0,
        isRunning: false,
        isPaused: false,
      }

    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      }

    case 'START_TIMER':
      return {
        ...state,
        isRunning: true,
        isPaused: false,
      }

    case 'PAUSE_TIMER':
      return {
        ...state,
        isRunning: false,
        isPaused: true,
      }

    case 'RESET_TIMER':
      return {
        ...state,
        elapsedTime: 0,
        isRunning: false,
        isPaused: false,
      }

    case 'UPDATE_ELAPSED':
      return {
        ...state,
        elapsedTime: action.payload,
      }

    case 'ADJUST_DURATION':
      // Keep the absolute elapsed time, just update the duration
      return {
        ...state,
        settings: { ...state.settings, duration: action.payload },
      }

    default:
      return state
  }
}

function loadSettings(): TimerSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const stored = JSON.parse(raw)
    if (typeof stored !== 'object' || stored === null) return DEFAULT_SETTINGS
    return {
      duration: typeof stored.duration === 'number' && stored.duration > 0 ? stored.duration : DEFAULT_SETTINGS.duration,
      soundEnabled:
        typeof stored.soundEnabled === 'boolean' ? stored.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
      soundFile:
        stored.soundFile === 'tibetan-bowl-small-soft' || stored.soundFile === 'siren-alarm'
          ? stored.soundFile
          : DEFAULT_SETTINGS.soundFile,
      showDigitalReadout:
        typeof stored.showDigitalReadout === 'boolean'
          ? stored.showDigitalReadout
          : DEFAULT_SETTINGS.showDigitalReadout,
      circleColor: typeof stored.circleColor === 'string' ? stored.circleColor : DEFAULT_SETTINGS.circleColor,
      negativeSpaceColor:
        typeof stored.negativeSpaceColor === 'string'
          ? stored.negativeSpaceColor
          : DEFAULT_SETTINGS.negativeSpaceColor,
      backgroundColor:
        typeof stored.backgroundColor === 'string' ? stored.backgroundColor : DEFAULT_SETTINGS.backgroundColor,
      timerAnimation:
        stored.timerAnimation === 'smooth' || stored.timerAnimation === 'clock'
          ? stored.timerAnimation
          : DEFAULT_SETTINGS.timerAnimation,
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

function initState(): TimerState {
  return {
    settings: loadSettings(),
    elapsedTime: 0,
    isRunning: false,
    isPaused: false,
  }
}

interface TimerContextType {
  state: TimerState
  dispatch: Dispatch<TimerAction>
}

const TimerContext = createContext<TimerContextType | undefined>(undefined)

export function TimerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(timerReducer, undefined, initState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.settings))
    } catch {
      // storage unavailable (private mode etc.) — settings just won't persist
    }
  }, [state.settings])

  return (
    <TimerContext.Provider value={{ state, dispatch }}>
      {children}
    </TimerContext.Provider>
  )
}

export function useTimer() {
  const context = useContext(TimerContext)
  if (context === undefined) {
    throw new Error('useTimer must be used within a TimerProvider')
  }
  return context
}
