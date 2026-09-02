import { IoRefresh } from 'react-icons/io5'
import { useTimer } from '../context/TimerContext'

interface ResetButtonProps {
  onPress: () => void
}

export default function ResetButton({ onPress }: ResetButtonProps) {
  const { state } = useTimer()
  const disabled = state.elapsedTime === 0 && !state.isRunning && !state.isPaused

  return (
    <button
      type="button"
      className="icon-button"
      onClick={onPress}
      disabled={disabled}
      aria-label="Reset timer"
    >
      <IoRefresh size={56} color={disabled ? '#CCC' : '#666'} />
    </button>
  )
}
