import { useGameStore } from '../game/gameStore';
import '../styles/mute-toggle.css';

export default function MuteToggle() {
  const { isMuted, toggleMute } = useGameStore();

  return (
    <button
      className="mute-toggle"
      onClick={toggleMute}
      aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
      type="button"
    >
      {isMuted ? '🔇' : '🔊'}
    </button>
  );
}
