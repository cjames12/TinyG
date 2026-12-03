---
title: 'Story 4-6: Round-End Celebration Message'
type: 'feature'
created: '2026-11-24'
status: 'done'
route: 'dispatch'
story_key: '4-6-round-end-celebration-message'
review_loop_iteration: 0
baseline_commit: '9d6cf00ce8aef3026fb138c496b22312268aefb6'
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** When a child completes a round by matching all shapes, the game currently provides no celebratory feedback or indication that the round is complete. This misses an opportunity to reinforce positive emotions and motivate the child to continue playing.

**Approach:** Display a brief (1–2 seconds), non-intrusive celebratory message ("Great job!") centered on screen when all shapes in a round are matched. The message uses a large, friendly font (Quicksand/Rubik, 32px+), vibrant color (not grayscale), and fades out smoothly. The message does not block the view of shapes fading into matched silhouettes. Timing coordinates with the celebration animation (1.5 second celebration trigger in App.tsx already exists).

## Boundaries & Constraints

**Always:**
- Display message "Great job!" when `showCelebration` state is true (already managed in App.tsx)
- Message text size must be 32px or larger (readable from distance)
- Font must be Quicksand or Rubik (design token compliance)
- Message color must be vibrant (saturated, not grayscale; e.g., from primary shape palette)
- Message displays for 1–2 seconds (recommend 1.5 seconds to sync with celebration animation)
- Message fades out smoothly using opacity transition (200–300ms fade duration)
- Message is centered horizontally and vertically on screen
- Message does not block interaction or view of game board
- Message does not interfere with shape fade animations (non-blocking overlay)
- Responsive on mobile (375px), tablet (768px), and desktop (1024px+)
- Accessible: text has sufficient contrast (≥3:1 against background)
- Animation runs at 60 FPS without jank

**Never:**
- Do not display multiple messages or change the message text
- Do not block touch events (must remain interactive)
- Do not use jarring or scary animations (keep tone positive)
- Do not display if round is incomplete (only on `showCelebration === true`)
- Do not persist message after fade-out (auto-remove from DOM)
- Do not modify game state or round completion logic (UI-only change)
- Do not use hardcoded colors (use design tokens)
- Do not apply heavy animations or blur effects (keep performant)

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Round complete | All shapes matched, `showCelebration = true` | "Great job!" message appears centered; displays 1.5s; fades out smoothly | Message renders correctly; no layout shift |
| Message timing | Celebration animation runs (1.5s lifecycle) | Message displays during animation lifecycle (0–1.5s) | Message synced with celebration animation |
| Fade-out | After 1.5s display time | Message fades out (opacity 1 → 0 over 200–300ms) | Smooth fade; no flash or stutter |
| Responsive sizing | Message on mobile (375px), tablet (768px), desktop (1024px+) | Message remains centered and readable on all sizes | Font scales appropriately; no overflow |
| Interaction during message | Child taps shape while message visible | Tap is registered; message does not block interaction | Message does not prevent shape selection |
| Color contrast | Message text vs. background | Contrast is ≥3:1 for WCAG compliance | Readable for all children including colorblind |
| Fast completion | Child matches shapes rapidly | Message still displays for full 1.5s; no truncation | No timing race conditions |
| Message removal | After fade-out completes | Message element removed from DOM | No lingering elements in memory |

</frozen-after-approval>

## Open Questions

- **Question 1: Message text alternatives** — Should message be customizable (e.g., "Great job!", "Awesome!", "Wonderful!") or fixed to "Great job!"?
  - **Option A (Recommended): Fixed message** — Simpler, consistent, no complexity. "Great job!" is universally positive.
  - **Option B: Randomized messages** — More variety and replay value. Children enjoy surprises.
  - **Decision impact:** Option A is recommended for Phase 1 (simpler). Option B can be future enhancement via design tokens.

- **Question 2: Message animation style** — Should message scale in/out, or just fade?
  - **Option A (Recommended): Fade only** — Simple, non-intrusive, doesn't distract from shape fading.
  - **Option B: Scale + fade** — More playful (e.g., scale 0 → 1 on appear, 1 → 0 on disappear). More delightful but busier.
  - **Decision impact:** Option A is recommended (keeps focus on game). Option B can be future enhancement.

## Code Map

- `src/App.tsx` -- Main app component; `showCelebration` state already manages celebration lifecycle (1.5s display); mounts celebration effect and cleanup; needs integration to render message component -- Celebration trigger & state management
- `src/App.css` -- Global styles; needs new `.celebration-message` class with animation (fade-in, hold, fade-out); responsive sizing and centering; vibrant color styling -- Message styling
- `src/components/CelebrationMessage.tsx` -- New component (not yet created); renders "Great job!" message; receives `showCelebration` prop; handles opacity transitions; mounts/unmounts based on state -- Message rendering
- `design-tokens.ts` (or `src/theme.ts`) -- Design tokens; uses existing color tokens and typography tokens (font, size) -- Token references
- `src/App.test.tsx` -- Existing app tests; may need to add test for celebration message visibility when `showCelebration` is true -- Integration test

## Tasks & Acceptance

**Execution:**

- [x] `src/components/CelebrationMessage.tsx` -- Create component that renders "Great job!" message; receives `show` prop; applies CSS classes for centering and animation; exports default component -- Creates message component

- [x] `src/styles/celebration-message.css` -- Add `.celebration-overlay` selector with centered positioning (fixed, top/left 50%, transform translate); add `.celebration-message` with large font, vibrant color; add `.celebration-overlay.fade-out` with opacity 0 transition (300ms) -- Styles message

- [x] `src/App.tsx` -- Import `CelebrationMessage` component; render it in JSX with `showCelebration` prop; ensure component receives state correctly and animates on prop change -- Integrates message into app

- [x] `design-tokens.ts` (or `src/theme.ts`) -- Verify typography tokens exist for message: font-family (Quicksand/Rubik), font-size (32px+), color (vibrant, e.g., shape color palette) -- Ensures token compliance

- [x] `src/components/CelebrationMessage.test.tsx` -- Add test: when `show` is true, message renders; when it becomes false after 1.5s, message fades and unmounts -- Verifies integration

**Acceptance Criteria:**

- [x] Given a round completes, when all shapes are matched, then "Great job!" message appears centered on screen

- [x] Given message is visible, when checking display time, then message shows for 1–2 seconds (recommend 1.5s)

- [x] Given message display time expires, when fade-out triggers, then message fades smoothly (opacity 1 → 0 over 200–300ms)

- [x] Given message is displayed, when checking font and color, then text size is 32px or larger and color is vibrant (not grayscale)

- [x] Given message is displayed, when child taps shape, then tap is registered and message does not block interaction

- [x] Given child plays on mobile, tablet, or desktop, when message displays, then it remains centered and readable on all breakpoints

- [x] Given message fade-out completes, when checking DOM, then message element is removed (no lingering elements)

- [x] Given message text and background are compared, when checking contrast, then ratio is at least 3:1 (WCAG compliant)

## Implementation Notes

### What's Already Built

The app has a 1.5-second celebration timer in `App.tsx` that sets `showCelebration` state:
```typescript
useEffect(() => {
  if (complete) {
    setShowCelebration(true);
    const timer = setTimeout(() => {
      store.advanceToNextRound();
      setShowCelebration(false);
    }, 1500);
    return () => clearTimeout(timer);
  }
}, [complete, store]);
```

This provides the **state management and timing** for the message. The new component just needs to render and animate based on this prop.

### Design Decision Summary

**Chosen approach:** 
- Fixed message "Great job!" (Option A)
- Fade-only animation (Option A)
- Display 1.5 seconds to match celebration timer
- Use Quicksand font and primary color palette
- Render in `App.tsx` near celebration animation (same coordinate space)

## Spec Change Log

None yet (first iteration).
