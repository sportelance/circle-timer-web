import { useTimer } from '../context/TimerContext'
import { useWindowSize } from '../hooks/useWindowSize'
import './CircleTimer.css'

export default function CircleTimer() {
  const { state, dispatch } = useTimer()
  const { width, height } = useWindowSize()

  const minDimension = Math.min(width, height)
  const isWideScreen = width >= height
  const circleSize = isWideScreen ? minDimension * 0.65 : width * 0.9
  const strokeWidth = 20
  const radius = (circleSize - strokeWidth) / 2
  const center = circleSize / 2

  const handleCirclePress = () => {
    if (state.isRunning) {
      dispatch({ type: 'PAUSE_TIMER' })
    } else if (state.elapsedTime < state.settings.duration) {
      dispatch({ type: 'START_TIMER' })
    } else {
      dispatch({ type: 'RESET_TIMER' })
    }
  }

  const getProgress = () => {
    if (state.settings.duration === 0) return 0
    return state.elapsedTime / state.settings.duration
  }

  // Pie slice covering the REMAINING portion, from the current progress
  // point sweeping clockwise back to 12 o'clock
  const getRemainingCirclePath = () => {
    const progress = getProgress()
    if (progress >= 1) return '' // Circle is completely gone
    if (progress <= 0) return '' // Full circle - use a Circle element instead

    const startAngle = -90 // -90 degrees = 12 o'clock
    const currentAngle = startAngle + progress * 360

    const startRad = (startAngle * Math.PI) / 180
    const currentRad = (currentAngle * Math.PI) / 180

    const startX = center + radius * Math.cos(startRad)
    const startY = center + radius * Math.sin(startRad)
    const currentX = center + radius * Math.cos(currentRad)
    const currentY = center + radius * Math.sin(currentRad)

    const remainingProgress = 1 - progress
    const largeArcFlag = remainingProgress > 0.5 ? 1 : 0

    return `M ${center} ${center} L ${currentX} ${currentY} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${startX} ${startY} Z`
  }

  const getTimeRemaining = () => {
    const remaining = Math.max(0, state.settings.duration - state.elapsedTime)
    const minutes = Math.floor(remaining / 60)
    const seconds = Math.floor(remaining % 60)

    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const getStatusText = () => {
    if (state.elapsedTime >= state.settings.duration) {
      return 'Done!'
    }
    if (state.isRunning) {
      return 'Running'
    }
    if (state.isPaused) {
      return 'Paused'
    }
    return 'Tap to start'
  }

  const progress = getProgress()

  return (
    <div className="circle-timer">
      <div
        className="circle-timer__readout"
        style={{ opacity: state.settings.showDigitalReadout ? 1 : 0 }}
      >
        <div className="circle-timer__time" style={{ color: state.settings.circleColor }}>
          {getTimeRemaining()}
        </div>
        <div className="circle-timer__status" style={{ color: state.settings.circleColor }}>
          {getStatusText()}
        </div>
      </div>

      <div
        className="circle-timer__circle"
        onClick={handleCirclePress}
        role="button"
        aria-label="Timer circle: tap to start, pause, or reset"
      >
        <svg width={circleSize} height={circleSize}>
          <circle cx={center} cy={center} r={radius} fill={state.settings.negativeSpaceColor} />
          {progress === 0 ? (
            <circle cx={center} cy={center} r={radius} fill={state.settings.circleColor} />
          ) : (
            progress < 1 && <path d={getRemainingCirclePath()} fill={state.settings.circleColor} />
          )}
        </svg>
      </div>
    </div>
  )
}
