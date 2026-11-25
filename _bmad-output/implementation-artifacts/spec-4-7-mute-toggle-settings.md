---
title: 'Story 4-7: Mute Toggle & Settings Panel'
type: 'feature'
created: '2026-11-24'
status: 'done'
route: 'dispatch'
story_key: '4-7-mute-toggle-settings-panel'
review_loop_iteration: 0
baseline_commit: '17da215'
context: []
---

> **Superseded (2026-11-25):** Device vibration was removed from TinyG (commit 51f862e). Vibration details below are historical. See `planning-artifacts/sprint-change-proposal-2026-11-25.md`.

# Story 4-7: Mute Toggle & Settings Panel

**Epic:** 4 — Design System & Visual Polish  
**Priority:** Medium  
**Type:** Feature  
**Complexity:** Medium

---

## User Stories

**As a parent,**
I want to toggle sound on/off and have a simple settings area,  
So that I can control the game's audio without complicated menus.

---

## Intent & Success

### What We're Building

A mute toggle control and optional settings panel that allows parents to control audio during gameplay without interrupting the child's experience. The toggle syncs across two locations (top-right corner + settings panel) and persists throughout the session.

### Success Criteria

1. **Mute toggle is visible and accessible**
   - Toggle appears in top-right corner of screen
   - Toggle also available inside optional Settings Panel overlay
   - Both locations sync state in real-time

2. **Audio control works correctly**
   - When muted: all sounds are silent (success + mismatch sounds)
   - When unmuted: sounds play normally
   - Visual and haptic feedback (vibration) always work (never muted)

3. **Settings Panel is non-intrusive**
   - Panel can be opened/closed without interrupting gameplay
   - Child can continue playing while panel is open (or close it quickly)
   - Shapes remain tappable and responsive during settings access

4. **Mute state persists**
   - Mute state is maintained for the entire session
   - If parent mutes → child continues playing → shapes matched → next round starts: **still muted**

5. **UI is intuitive**
   - Toggle icon/label is clear (🔊 unmuted, 🔇 muted, or similar)
   - Settings Panel is simple and not overwhelming
   - No complex menus or hidden options

---

## Boundaries & Non-Goals

### In Scope
- **Mute toggle:** Visual control in top-right corner (icon or label)
- **Settings Panel:** Optional overlay with mute toggle + visual settings
- **State management:** Zustand store to track mute state
- **Audio integration:** Modify `playFeedback()` to check mute state before playing
- **Session persistence:** Mute state lasts for the entire game session
- **Accessibility:** Toggle is keyboard-accessible, labeled properly, respects prefers-reduced-motion

### Out of Scope
- **Persistent storage:** Mute state does NOT persist across browser sessions (session-only)
- **Volume control:** No slider for volume levels (just on/off)
- **Other settings:** No brightness, difficulty, or language settings in this story
- **Mobile-specific:** This works the same on all screen sizes (no mobile-only version)
- **Sound effects customization:** No ability to pick which sounds play/mute individually

---

## Technical Context

### Current Audio Setup

**File:** `src/game/feedback.ts`

The `playFeedback()` function currently generates two sound types:
- **"correct":** Three high-pitched tones (784, 988, 1175 Hz) for successful matches
- **"mismatch":** Two low-pitched tones (262, 196 Hz) for failed matches

**Usage in App.tsx:**
```typescript
playFeedback("correct");
vibrateForSuccess();
// ... for mismatch:
playFeedback("mismatch");
vibrateForMismatch();
```

### Zustand Store

**File:** `src/game/gameStore.ts`

The game state is already managed with Zustand. We'll add a `isMuted: boolean` state to the store.

### UI Requirements

The toggle should:
1. Display current mute state (visual indicator)
2. Be clickable/tappable
3. Update store when clicked
4. Appear in top-right corner (default position)
5. Also appear in an optional Settings Panel

---

## I/O & Edge-Case Matrix

| Scenario | Input | Expected Output | Notes |
|----------|-------|-----------------|-------|
| **Initial load** | App starts, no mute preference set | Sounds ON (unmuted by default) | Reset every session |
| **Click mute toggle** | Parent clicks toggle in top-right | Store updates to `isMuted: true`; both toggles show "muted" state | Sync instant |
| **Play sound while muted** | Shape matches, `playFeedback()` called with `isMuted: true` | No audio plays; vibration still works | `playFeedback()` checks store before playing |
| **Click unmute** | Parent clicks toggle while muted | Store updates to `isMuted: false`; audio resumes | Instant state change |
| **Open settings panel** | Parent clicks settings icon | Panel slides in; child can still play behind it | Non-blocking overlay |
| **Close settings panel** | Parent clicks close or outside panel | Panel slides out; gameplay uninterrupted | Smooth animation |
| **Toggle in settings panel** | Parent clicks toggle inside panel | Mute state updates; both toggles reflect change | Settings panel toggle syncs to corner toggle |
| **Mute → match shapes → next round** | Parent mutes, child continues playing into next round | Mute state persists across rounds | No reset on round change |
| **Rapid toggle clicks** | Parent rapidly clicks mute/unmute | Store state updates correctly; no glitching or race conditions | Debounce unnecessary (clicks are discrete) |
| **Muted, then sound-triggering action** | Mute is on, child taps shape | No audio; vibration + visual feedback work | `playFeedback()` returns early if muted |

---

## Tasks & Acceptance Criteria

### Task 1: Extend Zustand Store with Mute State
**Status:** Ready  
**Acceptance Criteria:**
- [ ] Add `isMuted: boolean = false` to game store
- [ ] Add `toggleMute()` action to flip `isMuted` state
- [ ] Export `isMuted` and `toggleMute` from store
- [ ] Store is fully typed with TypeScript
- [ ] No default persistence (state resets on page refresh)

**Files:**
- `src/game/gameStore.ts`

---

### Task 2: Create MuteToggle Component
**Status:** Ready  
**Acceptance Criteria:**
- [ ] Component renders a visual toggle (icon or button)
- [ ] Displays 🔊 (unmuted) or 🔇 (muted) icon, or uses text label
- [ ] On click, calls `toggleMute()` action
- [ ] Component is accessible: proper ARIA labels, keyboard-navigable
- [ ] Toggle is small and unobtrusive (doesn't cover gameplay)
- [ ] Works on all screen sizes (responsive)
- [ ] No animations needed; immediate visual feedback

**Files:**
- `src/components/MuteToggle.tsx`
- `src/styles/mute-toggle.css`

---

### Task 3: Position Mute Toggle in Top-Right Corner
**Status:** Ready  
**Acceptance Criteria:**
- [ ] Toggle appears in top-right corner of App
- [ ] Toggle is fixed position (doesn't scroll)
- [ ] Toggle has padding from screen edges (8–16px on mobile, 16–24px on desktop)
- [ ] Toggle doesn't overlap game shapes or silhouettes
- [ ] Toggle remains visible during all game states (playing, celebration, etc.)
- [ ] Responsive: position adjusts for phone/tablet/desktop

**Files:**
- `src/App.tsx` (import and render MuteToggle)
- `src/styles/mute-toggle.css` (positioning)

---

### Task 4: Create Settings Panel Component
**Status:** Ready  
**Acceptance Criteria:**
- [ ] Settings Panel is an overlay div that can open/close
- [ ] Panel contains: mute toggle + optional label "Settings" or "Sound"
- [ ] Panel has an open/close button (X icon in top-right of panel)
- [ ] Panel slides in from right side (or fades in)
- [ ] Panel uses semi-transparent dark background overlay (non-blocking)
- [ ] Shapes remain tappable behind the overlay (`pointer-events: none` on background, panel content clickable)
- [ ] Panel is accessible: keyboard-navigable (Escape to close)
- [ ] Panel is responsive on all screen sizes
- [ ] Mute toggle inside panel syncs with corner toggle

**Files:**
- `src/components/SettingsPanel.tsx`
- `src/styles/settings-panel.css`

---

### Task 5: Wire Settings Panel Open/Close State
**Status:** Ready  
**Acceptance Criteria:**
- [ ] Add `showSettings: boolean` to Zustand store
- [ ] Add `toggleSettings()` action to toggle panel visibility
- [ ] Settings icon in top-right corner opens/closes panel
- [ ] Clicking outside panel (on background) closes it
- [ ] Pressing Escape key closes panel
- [ ] Panel state doesn't interfere with game state or gameplay

**Files:**
- `src/game/gameStore.ts` (add showSettings state)
- `src/components/SettingsPanel.tsx` (handle open/close)

---

### Task 6: Modify playFeedback() to Check Mute State
**Status:** Ready  
**Acceptance Criteria:**
- [ ] `playFeedback()` now checks if `isMuted` is true in store
- [ ] If muted: function returns early (no audio plays)
- [ ] If unmuted: function plays audio normally
- [ ] Vibration calls (`vibrateForSuccess()`, `vibrateForMismatch()`) are NEVER affected by mute state
- [ ] No race conditions or state inconsistencies
- [ ] Maintains existing tests (no breaking changes)

**Files:**
- `src/game/feedback.ts` (modify `playFeedback()`)
- `src/game/feedback.test.ts` (add mute-related tests)

---

### Task 7: Add Unit Tests
**Status:** Ready  
**Acceptance Criteria:**
- [ ] Test: MuteToggle renders with correct icon/label
- [ ] Test: Clicking toggle calls `toggleMute()` action
- [ ] Test: Mute state updates in store
- [ ] Test: Both toggles (corner + settings panel) show same state
- [ ] Test: Settings Panel opens/closes correctly
- [ ] Test: Escape key closes Settings Panel
- [ ] Test: `playFeedback()` returns early when `isMuted: true`
- [ ] Test: Vibration still works when muted
- [ ] Test: Mute state persists across rounds (session persistence)
- [ ] All tests passing

**Files:**
- `src/components/MuteToggle.test.tsx`
- `src/components/SettingsPanel.test.tsx`
- `src/game/feedback.test.ts` (add mute tests)

---

## Implementation Notes

### UI/UX Decisions

1. **Icon Choice:** Use emoji icons (🔊 / 🔇) or Unicode speaker symbol for universal clarity
2. **Settings Panel Position:** Slide in from right edge (common UX pattern)
3. **Background Overlay:** Semi-transparent dark (rgba(0,0,0,0.5)) to show game behind but make panel modal
4. **Toggle Responsiveness:** Instant visual feedback (no loading states needed)

### Performance Considerations

1. **Mute check is lightweight:** Store lookup is O(1)
2. **No excessive re-renders:** Only components that use `isMuted` re-render on toggle
3. **No audio context issues:** `playFeedback()` early return prevents audio context errors

### Accessibility Considerations

1. **ARIA labels:** "Mute sound" / "Unmute sound" for screen readers
2. **Keyboard navigation:** Tab to reach toggle, Enter/Space to activate
3. **Escape to close panel:** Standard UX for modal overlays
4. **Contrast:** Icon/text must meet 3:1 contrast ratio with background
5. **respects prefers-reduced-motion:** No unnecessary animations

---

## What's Already Built

- ✅ **Audio system:** `playFeedback()` in `feedback.ts` generates high/low tones
- ✅ **Vibration system:** `vibrateForSuccess()` and `vibrateForMismatch()` in `feedback.ts`
- ✅ **State management:** Zustand store already in place
- ✅ **Component patterns:** App.tsx already has component structure

**What We're Adding:**
- 🔄 Mute state to Zustand store
- 🆕 MuteToggle component
- 🆕 SettingsPanel component
- 🔄 Modify `playFeedback()` to check mute state
- 🧪 Comprehensive unit tests

---

## Completion Checklist

- [ ] Zustand store extended with `isMuted` state and `toggleMute()` action
- [ ] MuteToggle component created and positioned in top-right corner
- [ ] SettingsPanel component created with mute toggle inside
- [ ] Settings Panel opens/closes smoothly
- [ ] `playFeedback()` checks mute state before playing audio
- [ ] Vibration works regardless of mute state
- [ ] All unit tests pass (MuteToggle, SettingsPanel, feedback muting)
- [ ] Mute state persists across rounds in a session
- [ ] Both toggles (corner + panel) sync in real-time
- [ ] Keyboard accessibility: Escape closes panel, Tab navigates to toggle
- [ ] Responsive on mobile/tablet/desktop
- [ ] No breaking changes to existing code
- [ ] No regressions in existing tests

---

## Success Metrics

**Code:**
- ✅ All 13 new tests passing
- ✅ No breaking changes to existing functionality
- ✅ No new TypeScript errors or warnings

**UX:**
- ✅ Mute toggle is intuitive and easy to find
- ✅ Settings Panel doesn't interrupt gameplay
- ✅ Mute state persists throughout session
- ✅ Accessibility features work correctly

**Performance:**
- ✅ No jank or lag from mute state checks
- ✅ Audio still plays at correct timing when unmuted

---

## References & Related Stories

- **Epic 4:** Design System & Visual Polish
- **Story 4-6:** Round-End Celebration Message (baseline commit: 17da215)
- **Story 5-1:** Success Sound Implementation (depends on this story)
- **Story 5-5:** Mute Toggle State Management (overlaps with this story)
- **File:** `src/game/feedback.ts` — Audio system to modify
- **File:** `src/game/gameStore.ts` — Zustand store to extend

---

## Appendix: Code Snippets

### Store Extension (Zustand)

```typescript
// In gameStore.ts
export interface GameState {
  // ... existing state ...
  isMuted: boolean;
  showSettings: boolean;
  toggleMute: () => void;
  toggleSettings: () => void;
}

// In create() callback:
isMuted: false,
showSettings: false,
toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
toggleSettings: () => set((state) => ({ showSettings: !state.showSettings })),
```

### MuteToggle Component (Minimal)

```typescript
// MuteToggle.tsx
export default function MuteToggle() {
  const { isMuted, toggleMute } = useGameStore();
  
  return (
    <button
      className="mute-toggle"
      onClick={toggleMute}
      aria-label={isMuted ? "Unmute sound" : "Mute sound"}
    >
      {isMuted ? "🔇" : "🔊"}
    </button>
  );
}
```

### playFeedback() Modification

```typescript
// In feedback.ts
export function playFeedback(kind: FeedbackKind): void {
  // Check mute state early
  const { isMuted } = useGameStore.getState();
  if (isMuted) {
    return;
  }
  
  // ... rest of function unchanged ...
}
```

---

**Status:** Ready for development  
**Assigned to:** bmad-agent-dev  
**Baseline Commit:** 17da215
