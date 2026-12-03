import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useGameStore } from '../game/gameStore';
import MuteToggle from './MuteToggle';

describe('MuteToggle', () => {
  beforeEach(() => {
    useGameStore.setState({ isMuted: false });
  });

  afterEach(() => {
    cleanup();
  });

  it('renders with unmuted icon (🔊) when sound is on', () => {
    render(<MuteToggle />);
    const button = screen.getByRole('button', { name: /mute sound/i });
    expect(button.textContent).toContain('🔊');
  });

  it('renders with muted icon (🔇) when sound is off', () => {
    useGameStore.setState({ isMuted: true });
    render(<MuteToggle />);
    const button = screen.getByRole('button', { name: /unmute sound/i });
    expect(button.textContent).toContain('🔇');
  });

  it('toggles mute state when clicked', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<MuteToggle />);
    
    const button = screen.getByRole('button', { name: /mute sound/i });
    expect(useGameStore.getState().isMuted).toBe(false);
    
    await user.click(button);
    expect(useGameStore.getState().isMuted).toBe(true);
    
    rerender(<MuteToggle />);
    const toggledButton = screen.getByRole('button', { name: /unmute sound/i });
    expect(toggledButton.textContent).toContain('🔇');
  });

  it('has accessible ARIA label for unmuted state', () => {
    render(<MuteToggle />);
    const button = screen.getByRole('button', { name: /mute sound/i });
    expect(button.getAttribute('aria-label')).toBe('Mute sound');
  });

  it('has accessible ARIA label for muted state', () => {
    useGameStore.setState({ isMuted: true });
    render(<MuteToggle />);
    const button = screen.getByRole('button', { name: /unmute sound/i });
    expect(button.getAttribute('aria-label')).toBe('Unmute sound');
  });

  it('is keyboard navigable (tab-accessible)', () => {
    const { container } = render(<MuteToggle />);
    const button = container.querySelector('.mute-toggle') as HTMLButtonElement;
    expect(button?.type).toBe('button');
  });
});
