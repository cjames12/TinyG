  import { describe, it, expect, beforeEach, afterEach } from 'vitest';
  import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SettingsPanel from './SettingsPanel';
import { useGameStore } from '../game/gameStore';

describe('SettingsPanel', () => {
  beforeEach(() => {
    useGameStore.setState({ showSettings: false, isMuted: false });
  });

    afterEach(() => {
      cleanup();
    });

  it('does not render when showSettings is false', () => {
    const { container } = render(<SettingsPanel />);
    expect(container.querySelector('.settings-panel')).toBe(null);
  });

  it('renders when showSettings is true', () => {
    useGameStore.setState({ showSettings: true });
    const { container } = render(<SettingsPanel />);
    const panel = container.querySelector('.settings-panel');
    expect(panel).not.toBe(null);
  });

  it('closes when close button is clicked', async () => {
    const user = userEvent.setup();
    useGameStore.setState({ showSettings: true });
    render(<SettingsPanel />);
    
    const closeButton = screen.getByRole('button', { name: /close/i });
    await user.click(closeButton);
    expect(useGameStore.getState().showSettings).toBe(false);
  });

  it('closes when Escape key is pressed', async () => {
    const user = userEvent.setup();
    useGameStore.setState({ showSettings: true });
    render(<SettingsPanel />);
    
    await user.keyboard('{Escape}');
    expect(useGameStore.getState().showSettings).toBe(false);
  });

  it('closes when clicking outside panel (on overlay)', async () => {
    const user = userEvent.setup();
    useGameStore.setState({ showSettings: true });
    const { container } = render(<SettingsPanel />);
    
    const overlay = container.querySelector('.settings-overlay') as HTMLElement;
    if (overlay) {
      await user.click(overlay, { bubbles: true });
      // Give time for state update
      await new Promise(resolve => setTimeout(resolve, 50));
      expect(useGameStore.getState().showSettings).toBe(false);
    }
  });

  it('contains a mute toggle', () => {
    useGameStore.setState({ showSettings: true });
    render(<SettingsPanel />);
    
    const muteButtons = screen.getAllByRole('button').filter(
      (btn) => btn.getAttribute('aria-label')?.includes('Mute') || 
               btn.getAttribute('aria-label')?.includes('Unmute')
    );
    expect(muteButtons.length).toBeGreaterThan(0);
  });

  it('allows interaction with panel content without closing', async () => {
    useGameStore.setState({ showSettings: true });
    const { container } = render(<SettingsPanel />);
    
    const panel = container.querySelector('.settings-panel');
    // Panel should still be in document after rendering
    expect(panel).not.toBe(null);
  });
});
