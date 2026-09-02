export type SoundFileKey = 'tibetan-bowl-small-soft' | 'siren-alarm'

export interface TimerSettings {
  duration: number // in seconds
  soundEnabled: boolean
  soundFile: SoundFileKey
  showDigitalReadout: boolean
  circleColor: string
  negativeSpaceColor: string
  backgroundColor: string
  timerAnimation: 'smooth' | 'clock'
}

export interface TimerState {
  settings: TimerSettings
  elapsedTime: number
  isRunning: boolean
  isPaused: boolean
}

export type TimerAction =
  | { type: 'SET_DURATION'; payload: number }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<TimerSettings> }
  | { type: 'START_TIMER' }
  | { type: 'PAUSE_TIMER' }
  | { type: 'RESET_TIMER' }
  | { type: 'UPDATE_ELAPSED'; payload: number }
  | { type: 'ADJUST_DURATION'; payload: number }
