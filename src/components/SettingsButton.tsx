import { IoSettings } from 'react-icons/io5'

interface SettingsButtonProps {
  onPress: () => void
}

export default function SettingsButton({ onPress }: SettingsButtonProps) {
  return (
    <button type="button" className="icon-button" onClick={onPress} aria-label="Settings">
      <IoSettings size={56} color="#666" />
    </button>
  )
}
