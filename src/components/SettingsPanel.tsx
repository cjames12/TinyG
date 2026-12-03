import { useEffect, useRef } from 'react';
import { useGameStore } from '../game/gameStore';
import MuteToggle from './MuteToggle';
import '../styles/settings-panel.css';

export default function SettingsPanel() {
  const { showSettings, toggleSettings } = useGameStore();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showSettings) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        toggleSettings();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [showSettings, toggleSettings]);

  if (!showSettings) {
    return null;
  }

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      toggleSettings();
    }
  };

  return (
    <div className="settings-overlay" onClick={handleOverlayClick}>
      <div className="settings-panel" ref={dialogRef} role="dialog" aria-modal="true">
        <div className="settings-header">
          <h2>Settings</h2>
          <button
            className="settings-close"
            onClick={toggleSettings}
            aria-label="Close settings"
            type="button"
          >
            ✕
          </button>
        </div>
        <div className="settings-content">
          <div className="settings-item">
            <span className="settings-label">Sound</span>
            <MuteToggle />
          </div>
        </div>
      </div>
    </div>
  );
}
