- source_spec: `_bmad-output/implementation-artifacts/spec-shape-silhouette-sorter.md`
  summary: Complete the paused product brief for the broader age-3-to-6 game collection.
  evidence: The user chose to build only the first game now and revisit the product brief later; its remaining sections are still placeholders.
- source_spec: `_bmad-output/implementation-artifacts/spec-irregular-scatter-and-error-sound.md`
  summary: Clear the prior match announcement when replay starts a new round.
  evidence: After replay, the live status can retain the final match announcement from the completed round.
- source_spec: `_bmad-output/implementation-artifacts/spec-irregular-scatter-and-error-sound.md`
  summary: Hand keyboard focus to an active game control after matching or replay.
  evidence: Matching disables the focused board buttons, and replay removes its own button without explicitly moving focus.
- source_spec: `_bmad-output/implementation-artifacts/spec-irregular-scatter-and-error-sound.md`
  summary: Announce when a silhouette is tapped before selecting a shape.
  evidence: The no-selection result is ignored by the UI, so the status remains unchanged after that action.
- source_spec: `_bmad-output/implementation-artifacts/spec-irregular-scatter-and-error-sound.md`
  summary: Reject match attempts for shapes that are not part of the current round.
  evidence: The exported game helpers accept any catalog ShapeId, though the UI only supplies IDs present in the current board.
- source_spec: `_bmad-output/implementation-artifacts/epic-1/spec-1-1-shape-selection-visual-cue.md`
  summary: Handle selection persistence when child taps already-selected shape (should remain selected, not deselect).
  evidence: Story 1-1 (visual cue) is out of scope for game logic. Story 1.4 (Shape Deselection & Multi-Shape Selection) handles the interaction pattern for switching and persisting selections.
- source_spec: `_bmad-output/implementation-artifacts/spec-remove-vibration-dead-code.md`
  summary: Fix pre-existing test isolation failures - 10 order-dependent failures in src/App.test.tsx (game-store/timer state leaks between tests) and a load-dependent timeout in src/game/story-2-3-round-completion.test.ts.
  evidence: Baseline on master at 7f601be was 573 passed / 11 failed before any vibration change; each failing test passes in isolation. Split from the vibration cleanup by user decision (Option A).
- source_spec: `_bmad-output/implementation-artifacts/spec-remove-vibration-dead-code.md`
  summary: Load-dependent flaky tests under full-suite runs (story-3-2-responsive-breakpoints, story-2-3-round-completion) beyond the App.test.tsx isolation issue.
  evidence: story-3-2 failed once under full-suite load during this build and passes alone; story-2-3 timed out at baseline and passes alone. Pre-existing, not caused by the vibration cleanup.
- source_spec: `_bmad-output/implementation-artifacts/spec-remove-vibration-dead-code.md`
  summary: Update or annotate 14 root-level docs (CHANGES_SUMMARY.md, QUICK_REFERENCE.md, IMPLEMENTATION_SUMMARY.md, README_STORY_1_3.md, STORY-3-4-COMPLETION.md, VISUAL_DEMO.md, etc.) that still describe device vibration and the deleted vibrate helpers.
  evidence: `git grep -il vibrat -- *.md` outside _bmad lists them; stale since commit 51f862e; manual test steps there (e.g. 'shake + sound + vibration') now mislead testers.
- source_spec: `_bmad-output/implementation-artifacts/spec-remove-vibration-dead-code.md`
  summary: Fix 24 pre-existing TS6133 unused-variable errors in 8 test files that make `npm run build` (tsc --noEmit) fail.
  evidence: `npx tsc --noEmit` reports only TS6133 errors in CelebrationMessage/SettingsPanel tests and story-3-3/3-4/3-5/4-1/4-2/4-4 tests; none on lines changed by this build. Severity medium: blocks the build script.
- source_spec: `_bmad-output/implementation-artifacts/spec-remove-vibration-dead-code.md`
  summary: Replace literal-only timing assertions in story-4-2-visual-feedback-consistency.test.ts with checks against real constants (shake duration, sound length) or delete them.
  evidence: Tests like 'should maintain error feedback consistency' compare hard-coded numbers (400 >= 280) and cannot fail from app changes; pattern pre-dates this build.
- source_spec: `_bmad-output/implementation-artifacts/epic-4/spec-4-1-design-tokens-system-colors-typography-spacing.md`
  summary: Reconcile the planned shape palette with the existing game palette.
  evidence: Architecture and UX specify colors that differ from current shapeCatalog values; Story 4-1 preserved the running palette by approved scope.
- source_spec: `_bmad-output/implementation-artifacts/epic-4/spec-4-1-design-tokens-system-colors-typography-spacing.md`
  summary: Resolve the planned shape palette's contrast shortfall against the game background.
  evidence: Planned yellow #FDD835 on #FAFAFA does not meet the stated 3:1 graphics contrast target; this palette is not the current runtime catalog.
- source_spec: `_bmad-output/implementation-artifacts/epic-4/spec-4-1-design-tokens-system-colors-typography-spacing.md`
  summary: Ensure the mute and settings controls meet the 48px minimum touch-target size.
  evidence: Existing desktop and mobile icon buttons render smaller than 48px; this predates the token migration and needs a focused accessibility change.
- source_spec: `_bmad-output/implementation-artifacts/epic-4/spec-4-1-design-tokens-system-colors-typography-spacing.md`
  summary: Keep the round-end celebration message at least 32px on narrow screens.
  evidence: The existing mobile breakpoint allows a 28px minimum, below Story 4-6's 32px requirement; the current token migration preserves that responsive behavior.

- source_spec: `_bmad-output/implementation-artifacts/epic-1/spec-1-4-shape-deselection-multi-shape-selection.md`
  summary: Clear the pending 400ms animation/shake remove-timers in `App.handleTargetTap` on unmount or round change.
  evidence: Unverified (would be medium). To settle it, test whether a timer started in one round removes a same-id shake or animation in the next round, or after unmount between tests.
- source_spec: `_bmad-output/implementation-artifacts/epic-1/spec-1-4-shape-deselection-multi-shape-selection.md`
  summary: Tighten the AGENTS.md artifact-layout rules (no epic-3 in diagram, cross-epic or epic-less specs, root-level STORY_* reports, sprint-status `story_location`).
  evidence: Blind review of the Story 1-4 diff; the fix edits an agent-context file, so it is deferred.
## Deferred from: code review of epic-1 branch, Stories 1-4 and 1-5 (2026-12-04)

- Celebration auto-advance timer restarts on every store update. `App.tsx:124` lists `[complete, store]` as dependencies, and `useGameStore()` returns a new object on every `set`. So the 400ms `removeAnimatingShape` after the final match (and any other store write) resets the 1.5s timer, and the celebration lasts about 1.9s. This was already in `master`. Fix: depend on `complete` only, or read `advanceToNextRound` through a selector.
- `App.handleTargetTap` repeats the re-entry guards (animating, shaking, matched) inline instead of calling `store.canProcessTap`, so the two copies can drift apart. This was already in `master`.
- `ARCHITECTURE.md:150` still describes `[RoundComplete] → pause → startNewRound() → [Playing]`. Story 1-5 removed `startNewRound`; the real flow is `attemptMatch` (final match) → `roundComplete` → `advanceToNextRound` → `selecting`. Planning doc, so deferred.
- The Technical Decisions in `epic-1/epic-1-context.md` list `GameState: 'active' | 'feedbackSuccess' | 'feedbackMismatch' | 'roundComplete'`, but the code uses `idle | selecting | feedback | animating | roundComplete`. Context doc drift, so deferred.
