import { useEffect, useState } from 'react'
import {
  IoCheckmark,
  IoChevronDown,
  IoChevronForward,
  IoClose,
  IoRadioButtonOff,
  IoRadioButtonOn,
} from 'react-icons/io5'
import { useTimer } from '../context/TimerContext'
import type { TimerSettings } from '../types'
import './SettingsModal.css'

interface SettingsModalProps {
  visible: boolean
  onClose: () => void
}

const COLOR_OPTIONS = [
  { name: 'White', value: '#FFFFFF' },
  { name: 'Black', value: '#000000' },
  { name: 'Blue', value: '#4A90E2' },
  { name: 'Green', value: '#50C878' },
  { name: 'Purple', value: '#9B59B6' },
  { name: 'Orange', value: '#F39C12' },
  { name: 'Red', value: '#E74C3C' },
  { name: 'Teal', value: '#1ABC9C' },
  { name: 'Gray', value: '#808080' },
]

const SOUND_OPTIONS = [
  { label: 'Tibetan Bowl', value: 'tibetan-bowl-small-soft' },
  { label: 'Gentle Alarm', value: 'siren-alarm' },
]

export default function SettingsModal({ visible, onClose }: SettingsModalProps) {
  const { state, dispatch } = useTimer()
  const [activeTab, setActiveTab] = useState<'general' | 'colors'>('general')
  const [showSoundList, setShowSoundList] = useState(false)

  // Close on Escape + lock body scroll while open
  useEffect(() => {
    if (!visible) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [visible, onClose])

  if (!visible) return null

  const updateSetting = <K extends keyof TimerSettings>(key: K, value: TimerSettings[K]) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: { [key]: value } })
  }

  // Prevent selecting the same color for all three settings
  const isColorDisabled = (colorValue: string, colorType: 'circle' | 'background' | 'negativeSpace') => {
    if (colorType === 'circle') {
      return false
    }
    const { circleColor, backgroundColor, negativeSpaceColor } = state.settings
    if (colorType === 'background') {
      return colorValue === negativeSpaceColor && colorValue === circleColor
    }
    // negativeSpace
    return colorValue === backgroundColor && colorValue === circleColor
  }

  const renderGeneralSettings = () => (
    <div className="settings-modal__section">
      <h2 className="settings-modal__section-title">General Settings</h2>

      <div className="settings-modal__setting-row">
        <button
          type="button"
          className="settings-modal__sound-row"
          onClick={() => setShowSoundList((prev) => !prev)}
          aria-expanded={showSoundList}
        >
          <span className="settings-modal__setting-label">Timer Sound</span>
          {showSoundList ? (
            <IoChevronDown size={20} color="#4A90E2" />
          ) : (
            <IoChevronForward size={20} color="#4A90E2" />
          )}
          <span className="settings-modal__sound-current">
            {SOUND_OPTIONS.find((opt) => opt.value === state.settings.soundFile)?.label}
          </span>
        </button>
        <input
          type="checkbox"
          className="switch"
          checked={state.settings.soundEnabled}
          onChange={(event) => updateSetting('soundEnabled', event.target.checked)}
          aria-label="Timer sound enabled"
        />
      </div>
      {showSoundList && (
        <div className="settings-modal__sound-list">
          {SOUND_OPTIONS.map((option) => (
            <button
              type="button"
              key={option.value}
              className="settings-modal__sound-option"
              onClick={() => updateSetting('soundFile', option.value as TimerSettings['soundFile'])}
            >
              {state.settings.soundFile === option.value ? (
                <IoRadioButtonOn size={20} color="#4A90E2" />
              ) : (
                <IoRadioButtonOff size={20} color="#999" />
              )}
              <span
                className={
                  state.settings.soundFile === option.value
                    ? 'settings-modal__sound-option-label settings-modal__sound-option-label--selected'
                    : 'settings-modal__sound-option-label'
                }
              >
                {option.label}
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="settings-modal__setting-row">
        <span className="settings-modal__setting-label">Digital Readout</span>
        <input
          type="checkbox"
          className="switch"
          checked={state.settings.showDigitalReadout}
          onChange={(event) => updateSetting('showDigitalReadout', event.target.checked)}
          aria-label="Digital readout"
        />
      </div>

      <div className="settings-modal__setting-row">
        <span className="settings-modal__setting-label">Smooth Timer Updates</span>
        <input
          type="checkbox"
          className="switch"
          checked={state.settings.timerAnimation === 'smooth'}
          onChange={(event) => updateSetting('timerAnimation', event.target.checked ? 'smooth' : 'clock')}
          aria-label="Smooth timer updates"
        />
      </div>
    </div>
  )

  const renderColorSettings = () => (
    <div className="settings-modal__section">
      <h2 className="settings-modal__section-title">Color Settings</h2>

      <div className="settings-modal__color-section">
        <h3 className="settings-modal__color-section-title">Circle Color</h3>
        <div className="settings-modal__color-grid">
          {COLOR_OPTIONS.map((color) => (
            <button
              type="button"
              key={color.value}
              className={`settings-modal__swatch${
                state.settings.circleColor === color.value ? ' settings-modal__swatch--selected' : ''
              }`}
              style={{ backgroundColor: color.value }}
              onClick={() => updateSetting('circleColor', color.value)}
              aria-label={`Circle color ${color.name}`}
              aria-pressed={state.settings.circleColor === color.value}
            >
              {state.settings.circleColor === color.value && <IoCheckmark size={20} color="#FFFFFF" />}
            </button>
          ))}
        </div>
      </div>

      <div className="settings-modal__color-section">
        <h3 className="settings-modal__color-section-title">Background Color</h3>
        <div className="settings-modal__color-grid">
          {COLOR_OPTIONS.map((color) => {
            const disabled = isColorDisabled(color.value, 'background')
            return (
              <button
                type="button"
                key={color.value}
                className={`settings-modal__swatch${
                  state.settings.backgroundColor === color.value ? ' settings-modal__swatch--selected' : ''
                }${disabled ? ' settings-modal__swatch--disabled' : ''}`}
                style={{ backgroundColor: color.value }}
                onClick={() => !disabled && updateSetting('backgroundColor', color.value)}
                disabled={disabled}
                aria-label={`Background color ${color.name}`}
                aria-pressed={state.settings.backgroundColor === color.value}
              >
                {state.settings.backgroundColor === color.value && <IoCheckmark size={20} color="#000000" />}
                {disabled && <IoClose size={20} color="#FF0000" />}
              </button>
            )
          })}
        </div>
      </div>

      <div className="settings-modal__color-section">
        <h3 className="settings-modal__color-section-title">Timer Erase Color</h3>
        <p className="settings-modal__color-section-subtitle">
          Color that "paints over" the timer as it runs
        </p>
        <div className="settings-modal__color-grid">
          {COLOR_OPTIONS.map((color) => {
            const disabled = isColorDisabled(color.value, 'negativeSpace')
            return (
              <button
                type="button"
                key={color.value}
                className={`settings-modal__swatch${
                  state.settings.negativeSpaceColor === color.value
                    ? ' settings-modal__swatch--selected'
                    : ''
                }${disabled ? ' settings-modal__swatch--disabled' : ''}`}
                style={{ backgroundColor: color.value }}
                onClick={() => !disabled && updateSetting('negativeSpaceColor', color.value)}
                disabled={disabled}
                aria-label={`Timer erase color ${color.name}`}
                aria-pressed={state.settings.negativeSpaceColor === color.value}
              >
                {state.settings.negativeSpaceColor === color.value && (
                  <IoCheckmark size={20} color="#000000" />
                )}
                {disabled && <IoClose size={20} color="#FF0000" />}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )

  return (
    <div className="settings-modal__overlay" onClick={onClose}>
      <div
        className="settings-modal__panel"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
      >
        <div className="settings-modal__header">
          <h1 className="settings-modal__title">Settings</h1>
          <button
            type="button"
            className="settings-modal__close"
            onClick={onClose}
            aria-label="Close settings"
          >
            <IoClose size={24} color="#666" />
          </button>
        </div>

        <div className="settings-modal__tabs" role="tablist">
          <button
            type="button"
            className={`settings-modal__tab${activeTab === 'general' ? ' settings-modal__tab--active' : ''}`}
            onClick={() => setActiveTab('general')}
            role="tab"
            aria-selected={activeTab === 'general'}
          >
            General
          </button>
          <button
            type="button"
            className={`settings-modal__tab${activeTab === 'colors' ? ' settings-modal__tab--active' : ''}`}
            onClick={() => setActiveTab('colors')}
            role="tab"
            aria-selected={activeTab === 'colors'}
          >
            Colors
          </button>
        </div>

        <div className="settings-modal__content">
          {activeTab === 'general' ? renderGeneralSettings() : renderColorSettings()}
        </div>
      </div>
    </div>
  )
}
