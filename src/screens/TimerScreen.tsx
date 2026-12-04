import { useState } from 'react'
import { useTimer } from '../context/TimerContext'
import { useTimerEngine } from '../hooks/useTimerEngine'
import { useWakeLock } from '../hooks/useWakeLock'
import CircleTimer from '../components/CircleTimer'
import TimeWheel from '../components/TimeWheel'
import SettingsButton from '../components/SettingsButton'
import ResetButton from '../components/ResetButton'
import SettingsModal from '../components/SettingsModal'
import './TimerScreen.css'

export default function TimerScreen() {
  const { stopSound } = useTimerEngine()
  const { state, dispatch } = useTimer()
  const [showSettings, setShowSettings] = useState(false)

  useWakeLock(state.isRunning)

  const handleReset = () => {
    stopSound()
    dispatch({ type: 'RESET_TIMER' })
  }

  return (
    <div className="timer-screen" style={{ backgroundColor: state.settings.backgroundColor }}>
      <div className="timer-screen__settings">
        <SettingsButton onPress={() => setShowSettings(true)} />
      </div>

      <div className="timer-screen__reset">
        <ResetButton onPress={handleReset} />
      </div>

      <div className="timer-screen__timer">
        <CircleTimer />
      </div>

      <div className="timer-screen__wheel">
        <TimeWheel />
      </div>

      <SettingsModal visible={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  )
}
